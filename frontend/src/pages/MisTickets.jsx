import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Plus } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Confirmar from "../components/Confirmar";
import TablaTickets from "../components/TablaTickets";
import { Pastilla } from "../components/Chips";
import { apiGet, apiPatch } from "../api/api";
import { ESTADOS, ahoraIso } from "../utils/datos";

export default function MisTickets() {
  const location = useLocation();
  const [mensaje, setMensaje] = useState(location.state?.mensaje ? { tipo: "ok", texto: location.state.mensaje } : null);
  const [tickets, setTickets] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [filtro, setFiltro] = useState("todos");
  const [error, setError] = useState("");
  const [cancelar, setCancelar] = useState(null);

  useEffect(() => {
    document.title = "Mis tickets · NoExitRooms";
    Promise.all([apiGet("/tickets"), apiGet("/bookings/me")])
      .then(([t, r]) => {
        setTickets(t);
        setReservas(r);
      })
      .catch((err) => setError(err.message));
  }, []);

  async function cancelarReserva(reserva) {
    try {
      await apiPatch(`/bookings/${reserva.id}/status`, { status: "cancelada" });
      setReservas(reservas.filter((r) => r.id !== reserva.id));
      setMensaje({ tipo: "ok", texto: "Reserva cancelada." });
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!tickets) return <Cargando texto="Cargando tickets…" />;

  const ahora = ahoraIso();
  const proximas = reservas.filter((r) => r.starts_at.slice(0, 16) >= ahora && r.status !== "cancelada").reverse();
  const pendientes = tickets.filter((t) => t.status === "pendiente_cliente").length;
  const visibles = filtro === "todos" ? tickets : tickets.filter((t) => t.status === filtro);
  const opciones = [["todos", "Todos"], ...Object.entries(ESTADOS)];

  return (
    <>
      <div className="cabecera-pagina">
        <h1 style={{ fontSize: "2rem" }}>Mis tickets</h1>
        <Link className="boton boton-primario" to="/nuevo-ticket"><Plus /> Nuevo ticket</Link>
      </div>

      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}

      {pendientes > 0 && (
        <Aviso tipo="aviso">
          {pendientes === 1 ? "Tienes 1 ticket esperando tu respuesta." : `Tienes ${pendientes} tickets esperando tu respuesta.`}
        </Aviso>
      )}

      {proximas.length > 0 && (
        <section className="mis-reservas" aria-label="Tus reservas">
          <h2 className="tarjeta-titulo">Tus próximas reservas</h2>
          <div className="lista-reservas">
            {proximas.map((r) => (
              <div key={r.id} className="tarjeta reserva-mini">
                <Link to={"/salas/" + r.sala.slug}><b>{r.sala.name}</b></Link>
                <span>
                  {new Date(r.starts_at).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })} · {r.starts_at.slice(11, 16)} · {r.players} jugadores
                </span>
                <div className="fila-entre">
                  <Pastilla activa={r.status === "confirmada"}>{r.status === "confirmada" ? "Confirmada" : "Pendiente de confirmar"}</Pastilla>
                  <button className="boton-enlace" type="button" onClick={() => setCancelar(r)}>Cancelar</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="filtros-estado" role="group" aria-label="Filtrar por estado">
        {opciones.map(([valor, texto]) => {
          const n = valor === "todos" ? tickets.length : tickets.filter((t) => t.status === valor).length;
          return (
            <button key={valor} className="boton boton-secundario boton-pequeno" type="button" aria-pressed={valor === filtro} onClick={() => setFiltro(valor)}>
              {texto} ({n})
            </button>
          );
        })}
      </div>

      {tickets.length === 0 ? (
        <div className="tarjeta vacio">Todavía no has abierto ningún ticket. <Link to="/nuevo-ticket">Abre el primero</Link>.</div>
      ) : (
        <TablaTickets tickets={visibles} enlace="/mis-tickets/" columnas={["codigo", "asunto", "estado", "prioridad", "fecha"]} />
      )}

      {cancelar && (
        <Confirmar
          titulo="Cancelar reserva"
          texto="Dejaréis libre el hueco para otros jugadores."
          boton="Cancelar reserva"
          peligro
          onSi={() => cancelarReserva(cancelar)}
          onCerrar={() => setCancelar(null)}
        />
      )}
    </>
  );
}
