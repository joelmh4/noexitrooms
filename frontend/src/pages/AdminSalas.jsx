import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Plus, Trash2 } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Confirmar from "../components/Confirmar";
import { Dificultad, Pastilla } from "../components/Chips";
import { apiDelete, apiGet, apiPut } from "../api/api";
import { precio } from "../utils/datos";

export default function AdminSalas() {
  const location = useLocation();
  const [mensaje, setMensaje] = useState(location.state?.mensaje ? { tipo: "ok", texto: location.state.mensaje } : null);
  const [salas, setSalas] = useState(null);
  const [error, setError] = useState("");
  const [borrar, setBorrar] = useState(null);

  async function cargar() {
    try {
      setSalas(await apiGet("/rooms?all=1"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    document.title = "Salas · NoExitRooms";
    cargar();
  }, []);

  async function activar(sala) {
    try {
      await apiPut("/rooms/" + sala.id, { ...sala, is_active: !sala.is_active });
      setMensaje({ tipo: "ok", texto: sala.is_active ? "Sala desactivada: ya no sale en el catálogo." : "Sala activada." });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  async function borrarSala(sala) {
    try {
      await apiDelete("/rooms/" + sala.id);
      setMensaje({ tipo: "ok", texto: "Sala borrada." });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!salas) return <Cargando texto="Cargando salas…" />;

  return (
    <>
      <div className="cabecera-pagina">
        <h1 style={{ fontSize: "2rem" }}>Salas</h1>
        <Link className="boton boton-primario" to="/admin/salas/nueva"><Plus /> Nueva sala</Link>
      </div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}

      <div className="tabla-envoltorio">
        <table>
          <thead>
            <tr>
              <th scope="col">Sala</th><th scope="col">Temática</th><th scope="col">Dificultad</th><th scope="col">Duración</th>
              <th scope="col">Jugadores</th><th scope="col">Precio</th><th scope="col">Estado</th>
              <th scope="col"><span className="solo-lectores">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {salas.map((s) => (
              <tr key={s.id}>
                <td data-etiqueta="Sala" className="celda-principal"><strong>{s.name}</strong><div className="subtexto">/{s.slug}</div></td>
                <td data-etiqueta="Temática">{s.theme}</td>
                <td data-etiqueta="Dificultad"><Dificultad nivel={s.difficulty} /></td>
                <td data-etiqueta="Duración">{s.duration_min} min</td>
                <td data-etiqueta="Jugadores">{s.min_players}-{s.max_players}</td>
                <td data-etiqueta="Precio">{precio(s.price_per_person)}</td>
                <td data-etiqueta="Estado"><Pastilla activa={s.is_active}>{s.is_active ? "Activa" : "Inactiva"}</Pastilla></td>
                <td className="celda-acciones">
                  <div className="acciones">
                    <Link className="boton boton-secundario boton-pequeno" to={`/admin/salas/${s.id}/editar`}>Editar</Link>
                    <button className="boton boton-secundario boton-pequeno" onClick={() => activar(s)}>{s.is_active ? "Desactivar" : "Activar"}</button>
                    <button className="boton boton-peligro boton-pequeno" aria-label={"Borrar " + s.name} onClick={() => setBorrar(s)}><Trash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {borrar && (
        <Confirmar
          titulo="Borrar sala"
          texto={`Vas a borrar "${borrar.name}". No se puede deshacer.`}
          boton="Borrar"
          peligro
          onSi={() => borrarSala(borrar)}
          onCerrar={() => setBorrar(null)}
        />
      )}
    </>
  );
}
