import { useEffect, useState } from "react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Confirmar from "../components/Confirmar";
import { Pastilla } from "../components/Chips";
import { useAuth } from "../context/AuthContext";
import { apiGet, apiPatch } from "../api/api";
import { ROLES, fecha, iniciales } from "../utils/datos";

export default function AdminUsuarios() {
  const { user } = useAuth();
  const [mensaje, setMensaje] = useState(null);
  const [usuarios, setUsuarios] = useState(null);
  const [error, setError] = useState("");
  const [buscar, setBuscar] = useState("");
  const [rol, setRol] = useState("");
  const [pregunta, setPregunta] = useState(null);

  async function cargar() {
    try {
      setUsuarios(await apiGet("/users"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    document.title = "Usuarios · NoExitRooms";
    cargar();
  }, []);

  async function actualizar(u, cambios, texto) {
    try {
      await apiPatch("/users/" + u.id, cambios);
      setMensaje({ tipo: "ok", texto: texto });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  function cambiarRol(u, nuevoRol) {
    setPregunta({
      titulo: "Cambiar rol",
      texto: `${u.name} pasará a ser ${ROLES[nuevoRol]}.`,
      boton: "Cambiar rol",
      onSi: () => actualizar(u, { role: nuevoRol }, `${u.name} ahora es ${ROLES[nuevoRol]}.`),
    });
  }

  function activar(u) {
    if (!u.is_active) {
      actualizar(u, { is_active: true }, "Cuenta activada.");
      return;
    }
    setPregunta({
      titulo: "Desactivar cuenta",
      texto: `${u.name} no podrá iniciar sesión hasta que la actives de nuevo.`,
      boton: "Desactivar",
      peligro: true,
      onSi: () => actualizar(u, { is_active: false }, "Cuenta desactivada."),
    });
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!usuarios) return <Cargando texto="Cargando usuarios…" />;

  const texto = buscar.trim().toLowerCase();
  const visibles = usuarios.filter(
    (u) => (!texto || u.name.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto)) && (!rol || u.role === rol)
  );

  return (
    <>
      <div className="cabecera-pagina">
        <h1 style={{ fontSize: "2rem" }}>Usuarios</h1>
        <span className="texto-suave" aria-live="polite">{visibles.length} usuarios</span>
      </div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <form className="fila" role="search" aria-label="Filtrar usuarios" onSubmit={(e) => e.preventDefault()}>
        <div className="campo" style={{ flex: 1, minWidth: 220 }}>
          <label className="solo-lectores" htmlFor="buscar">Buscar</label>
          <input id="buscar" type="search" placeholder="Nombre o email" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        </div>
        <div className="campo" style={{ minWidth: 180 }}>
          <label className="solo-lectores" htmlFor="rol">Rol</label>
          <select id="rol" value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="">Todos los roles</option>
            <option value="cliente">Clientes</option>
            <option value="agente">Agentes</option>
            <option value="admin">Administradores</option>
          </select>
        </div>
      </form>

      <div className="tabla-envoltorio">
        <table>
          <thead>
            <tr>
              <th scope="col">Usuario</th><th scope="col">Rol</th><th scope="col">Estado</th><th scope="col">Alta</th>
              <th scope="col"><span className="solo-lectores">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((u) => {
              const soyYo = u.id === user.id;
              return (
                <tr key={u.id}>
                  <td data-etiqueta="Usuario" className="celda-principal">
                    <div className="fila">
                      <span className="avatar">{iniciales(u.name)}</span>
                      <div>
                        <strong>{u.name}</strong>{soyYo && <span className="subtexto"> (tú)</span>}
                        <div className="subtexto">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td data-etiqueta="Rol">
                    <label className="solo-lectores" htmlFor={"rol-" + u.id}>Rol de {u.name}</label>
                    <select id={"rol-" + u.id} className="boton boton-secundario boton-pequeno" disabled={soyYo} value={u.role} onChange={(e) => cambiarRol(u, e.target.value)}>
                      {Object.entries(ROLES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                    </select>
                  </td>
                  <td data-etiqueta="Estado"><Pastilla activa={u.is_active}>{u.is_active ? "Activa" : "Desactivada"}</Pastilla></td>
                  <td data-etiqueta="Alta" className="subtexto">{fecha(u.created_at)}</td>
                  <td className="celda-acciones">
                    <div className="acciones">
                      {!soyYo && (
                        <button className={"boton boton-pequeno " + (u.is_active ? "boton-secundario" : "boton-primario")} onClick={() => activar(u)}>
                          {u.is_active ? "Desactivar" : "Activar"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pregunta && <Confirmar {...pregunta} onCerrar={() => setPregunta(null)} />}
    </>
  );
}
