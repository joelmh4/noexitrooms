import { useEffect, useState } from "react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Confirmar from "../components/Confirmar";
import { Pastilla } from "../components/Chips";
import { apiGet, apiPatch } from "../api/api";
import { ahoraIso } from "../utils/datos";

const ESTADOS_RESERVA = { pendiente: "Pendiente", confirmada: "Confirmada", cancelada: "Cancelada" };

export default function AdminReservas() {
  const [mensaje, setMensaje] = useState(null);
  const [reservas, setReservas] = useState(null);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState("pendiente");
  const [pasadas, setPasadas] = useState(false);
  const [cancelar, setCancelar] = useState(null);

  async function cargar() {
    try {
      setReservas(await apiGet("/bookings"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    document.title = "Reservas · NoExitRooms";
    cargar();
  }, []);

  async function cambiarEstado(reserva, nuevo) {
    try {
      await apiPatch(`/bookings/${reserva.id}/status`, { status: nuevo });
      setMensaje({ tipo: "ok", texto: nuevo === "cancelada" ? "Reserva cancelada." : "Reserva confirmada." });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!reservas) return <Cargando texto="Cargando reservas…" />;

  const ahora = ahoraIso();
  const visibles = reservas.filter((r) => (!estado || r.status === estado) && (pasadas || r.starts_at.slice(0, 16) >= ahora));

  return (
    <>
      <div className="cabecera-pagina">
        <h1 style={{ fontSize: "2rem" }}>Reservas</h1>
        <span className="texto-suave" aria-live="polite">{visibles.length === 1 ? "1 reserva" : `${visibles.length} reservas`}</span>
      </div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <form className="fila" role="search" aria-label="Filtrar reservas" onSubmit={(e) => e.preventDefault()}>
        <div className="campo" style={{ minWidth: 200 }}>
          <label className="solo-lectores" htmlFor="estado">Estado</label>
          <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendientes de confirmar</option>
            <option value="confirmada">Confirmadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </div>
        <label className="casilla"><input type="checkbox" checked={pasadas} onChange={(e) => setPasadas(e.target.checked)} /> Ver también las pasadas</label>
      </form>

      {visibles.length === 0 ? (
        <div className="tabla-envoltorio"><p className="vacio">No hay reservas que coincidan.</p></div>
      ) : (
        <div className="tabla-envoltorio">
          <table>
            <thead>
              <tr>
                <th scope="col">Día y hora</th><th scope="col">Sala</th><th scope="col">Cliente</th><th scope="col">Jugadores</th>
                <th scope="col">Estado</th><th scope="col"><span className="solo-lectores">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((r) => {
                const futura = r.starts_at.slice(0, 16) >= ahora;
                return (
                  <tr key={r.id}>
                    <td data-etiqueta="Día y hora" className="celda-principal">
                      <strong>{new Date(r.starts_at).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })} · {r.starts_at.slice(11, 16)}</strong>
                    </td>
                    <td data-etiqueta="Sala">{r.sala.name}</td>
                    <td data-etiqueta="Cliente">{r.cliente.name}</td>
                    <td data-etiqueta="Jugadores">{r.players}</td>
                    <td data-etiqueta="Estado"><Pastilla activa={r.status === "confirmada"}>{ESTADOS_RESERVA[r.status]}</Pastilla></td>
                    <td className="celda-acciones">
                      <div className="acciones">
                        {r.status === "pendiente" && futura && (
                          <button className="boton boton-primario boton-pequeno" onClick={() => cambiarEstado(r, "confirmada")}>Confirmar</button>
                        )}
                        {r.status !== "cancelada" && futura && (
                          <button className="boton boton-secundario boton-pequeno" onClick={() => setCancelar(r)}>Cancelar</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {cancelar && (
        <Confirmar
          titulo="Cancelar reserva"
          texto="El hueco quedará libre para otros clientes."
          boton="Cancelar reserva"
          peligro
          onSi={() => cambiarEstado(cancelar, "cancelada")}
          onCerrar={() => setCancelar(null)}
        />
      )}
    </>
  );
}
