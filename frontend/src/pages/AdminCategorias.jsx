import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Campo from "../components/Campo";
import { Pastilla } from "../components/Chips";
import { apiGet, apiPost, apiPut } from "../api/api";

export default function AdminCategorias() {
  const [mensaje, setMensaje] = useState(null);
  const [categorias, setCategorias] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  const [nombre, setNombre] = useState("");
  const [errorNombre, setErrorNombre] = useState("");
  const [editando, setEditando] = useState(null); // id de la categoría que se está renombrando
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [errorRenombrar, setErrorRenombrar] = useState("");

  async function cargar() {
    try {
      setCategorias(await apiGet("/categories?all=1"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    document.title = "Categorías · NoExitRooms";
    cargar();
    apiGet("/tickets").then(setTickets).catch(() => {});
  }, []);

  async function crear(e) {
    e.preventDefault();
    if (nombre.trim().length < 3) {
      setErrorNombre("Mínimo 3 caracteres.");
      return;
    }
    try {
      await apiPost("/categories", { name: nombre });
      setNombre("");
      setErrorNombre("");
      setMensaje({ tipo: "ok", texto: "Categoría creada." });
      cargar();
    } catch (err) {
      setErrorNombre(err.message);
    }
  }

  async function guardarNombre(e) {
    e.preventDefault();
    if (nuevoNombre.trim().length < 3) {
      setErrorRenombrar("Mínimo 3 caracteres.");
      return;
    }
    try {
      await apiPut("/categories/" + editando, { name: nuevoNombre.trim() });
      setEditando(null);
      setMensaje({ tipo: "ok", texto: "Categoría renombrada." });
      cargar();
    } catch (err) {
      setErrorRenombrar(err.message);
    }
  }

  async function activar(c) {
    try {
      await apiPut("/categories/" + c.id, { is_active: !c.is_active });
      setMensaje({ tipo: "ok", texto: c.is_active ? "Categoría desactivada." : "Categoría activada." });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  function abrirRenombrar(c) {
    setEditando(c.id);
    setNuevoNombre(c.name);
    setErrorRenombrar("");
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!categorias) return <Cargando texto="Cargando categorías…" />;

  return (
    <>
      <div className="cabecera-pagina"><h1 style={{ fontSize: "2rem" }}>Categorías de tickets</h1></div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <form className="tarjeta fila" onSubmit={crear} noValidate style={{ alignItems: "end" }}>
        <Campo id="nombre" label="Nueva categoría" error={errorNombre} style={{ flex: 1, minWidth: 240 }}>
          <input id="nombre" maxLength="80" placeholder="Por ejemplo: Accesibilidad" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Campo>
        <button className="boton boton-primario" type="submit"><Plus /> Añadir</button>
      </form>

      <div className="pila">
        <div className="tabla-envoltorio">
          <table>
            <thead>
              <tr>
                <th scope="col">Categoría</th><th scope="col">Tickets</th><th scope="col">Estado</th>
                <th scope="col"><span className="solo-lectores">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td data-etiqueta="Categoría" className="celda-principal">
                    {editando === c.id ? (
                      <form className="fila" onSubmit={guardarNombre} noValidate>
                        <input aria-label="Nuevo nombre" maxLength="80" value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} />
                        <button className="boton boton-primario boton-pequeno" type="submit">Guardar</button>
                        <button className="boton boton-secundario boton-pequeno" type="button" onClick={() => setEditando(null)}>Cancelar</button>
                        {errorRenombrar && <span className="subtexto" style={{ color: "var(--peligro, #c0392b)" }}>{errorRenombrar}</span>}
                      </form>
                    ) : (
                      <strong>{c.name}</strong>
                    )}
                  </td>
                  <td data-etiqueta="Tickets">{tickets.filter((t) => t.category_id === c.id).length}</td>
                  <td data-etiqueta="Estado"><Pastilla activa={c.is_active}>{c.is_active ? "Activa" : "Inactiva"}</Pastilla></td>
                  <td className="celda-acciones">
                    <div className="acciones">
                      <button className="boton boton-secundario boton-pequeno" onClick={() => abrirRenombrar(c)}>Renombrar</button>
                      <button className="boton boton-secundario boton-pequeno" onClick={() => activar(c)}>{c.is_active ? "Desactivar" : "Activar"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="subtexto">Las categorías no se borran para no dejar tickets antiguos sin categoría: se desactivan y dejan de salir al crear un ticket.</p>
      </div>

    </>
  );
}
