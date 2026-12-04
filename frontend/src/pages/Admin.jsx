import { useEffect, useState } from "react";
import { Link } from "react-router";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import { ChipEstado, ChipPrioridad } from "../components/Chips";
import { apiGet, apiPatch } from "../api/api";
import { codigoTicket, fechaHora } from "../utils/datos";

const URGENCIA = ["alta", "media", "baja"];

// Tarjeta de arriba del dashboard (si tiene enlace es un <Link>)
function Monitor({ titulo, valor, detalle, color, href, alerta }) {
  const dentro = (
    <>
      <span className="monitor-titulo"><span className="piloto" style={{ "--c": color }}></span>{titulo}</span>
      <b>{valor}</b>
      <small>{detalle}</small>
    </>
  );
  if (!href) return <div className="monitor">{dentro}</div>;
  if (href.startsWith("#")) return <a className={"monitor" + (alerta ? " monitor-alerta" : "")} href={href}>{dentro}</a>;
  return <Link className={"monitor" + (alerta ? " monitor-alerta" : "")} to={href}>{dentro}</Link>;
}

export default function Admin() {
  const [mensaje, setMensaje] = useState(null);
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [agentes, setAgentes] = useState([]);
  const [error, setError] = useState("");

  async function cargar() {
    try {
      const [s, t, a] = await Promise.all([apiGet("/stats"), apiGet("/tickets"), apiGet("/users?role=agente")]);
      setStats(s);
      setTickets(t);
      setAgentes(a.filter((u) => u.is_active));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    document.title = "Dashboard · NoExitRooms";
    cargar();
  }, []);

  async function asignar(ticketId, agenteId) {
    if (!agenteId) return;
    try {
      await apiPatch(`/tickets/${ticketId}/assign`, { agent_id: Number(agenteId) });
      const agente = agentes.find((a) => a.id === Number(agenteId));
      setMensaje({ tipo: "ok", texto: `${codigoTicket(ticketId)} asignado a ${agente.name}.` });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!stats) return <Cargando texto="Cargando métricas…" />;

  const t = stats.tickets;
  const horas = t.horas_medias_hasta_resolver;
  let tiempo = "—";
  if (horas !== null) tiempo = horas < 48 ? String(horas).replace(".", ",") + " h" : Math.round(horas / 24) + " d";

  const estados = Object.entries(t.por_estado);

  const libres = tickets
    .filter((x) => x.agent_id === null && x.status !== "cerrado")
    .sort((a, b) => URGENCIA.indexOf(a.priority) - URGENCIA.indexOf(b.priority));

  return (
    <>
      <div className="cabecera-pagina">
        <div className="pila" style={{ gap: 4 }}>
          <p className="sobretitulo">{new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" })}</p>
          <h1 className="titulo-panel">Dashboard</h1>
        </div>
        <Link className="boton boton-secundario" to="/admin/tickets">Ver todos los tickets</Link>
      </div>

      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <div className="monitores">
        <Monitor titulo="Activos" valor={t.activos} detalle={`de ${t.total} en total`} color="var(--estado-abierto)" href="/admin/tickets" />
        <Monitor
          titulo="Sin asignar" valor={t.sin_asignar.total}
          detalle={t.sin_asignar.alta ? `${t.sin_asignar.alta} de prioridad alta` : "ninguno urgente"}
          color={t.sin_asignar.alta ? "var(--prioridad-alta)" : "var(--estado-cerrado)"}
          alerta={t.sin_asignar.alta > 0} href="#t-libres"
        />
        <Monitor titulo="Tiempo hasta resolver" valor={tiempo} detalle="media hasta el primer «resuelto»" color="var(--estado-resuelto)" />
        <Monitor
          titulo="Reservas por confirmar" valor={stats.reservas.pendientes_de_confirmar}
          detalle={`${stats.reservas.proximos_7_dias} ${stats.reservas.proximos_7_dias === 1 ? "partida" : "partidas"} en 7 días`}
          color="var(--estado-en-curso)" href="/admin/reservas"
        />
      </div>

      <div className="rejilla-panel">
        <section className="modulo modulo-ancho" aria-labelledby="t-cola">
          <h2 className="modulo-titulo" id="t-cola">Cola de tickets</h2>
          {t.total === 0 ? <p className="vacio">Todavía no hay tickets.</p> : (
            <>
              <ul className="leyenda">
                {estados.map(([e, n]) => (
                  <li key={e}><Link to={"/admin/tickets?estado=" + e}><ChipEstado estado={e} /><b>{n}</b></Link></li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="modulo" aria-labelledby="t-prioridad">
          <h2 className="modulo-titulo" id="t-prioridad">Activos por prioridad</h2>
          <ul className="leyenda">
            {URGENCIA.map((p) => (
              <li key={p}><ChipPrioridad prioridad={p} /><b>{t.activos_por_prioridad[p]}</b></li>
            ))}
          </ul>
        </section>

        <section className="modulo modulo-ancho" aria-labelledby="t-libres">
          <div className="fila-entre">
            <h2 className="modulo-titulo" id="t-libres">Sin asignar</h2>
            <span className="subtexto">Elige un agente y se le asigna al momento</span>
          </div>
          {libres.length === 0 ? <p className="vacio">No hay tickets sin asignar. ¡Bien!</p> : (
            <ul className="lista-libres">
              {libres.map((x) => (
                <li key={x.id} className="ticket-libre">
                  <span className="codigo-ticket">{codigoTicket(x.id)}</span>
                  <span className="ticket-libre-texto">
                    <Link to={"/soporte/" + x.id}>{x.subject}</Link>
                    <span className="subtexto">{x.cliente.name} · {x.categoria} · {fechaHora(x.created_at)}</span>
                  </span>
                  <ChipPrioridad prioridad={x.priority} />
                  <span>
                    <label className="solo-lectores" htmlFor={"asignar-" + x.id}>Asignar {codigoTicket(x.id)}</label>
                    <select id={"asignar-" + x.id} className="boton boton-secundario boton-pequeno" value="" onChange={(e) => asignar(x.id, e.target.value)}>
                      <option value="">Asignar a…</option>
                      {agentes.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="modulo" aria-labelledby="t-carga">
          <h2 className="modulo-titulo" id="t-carga">Carga de los agentes</h2>
          {stats.agentes.length === 0 ? <p className="vacio">No hay agentes activos.</p> : (
            <ul className="lista-simple">
              {stats.agentes.map((a) => (
                <li key={a.id || a.name}>
                  <b>{a.name}</b>: {a.activos} activos ({a.pendientes_cliente} esperan al cliente), {a.resueltos} resueltos
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="modulo modulo-ancho" aria-labelledby="t-categorias">
          <h2 className="modulo-titulo" id="t-categorias">Tickets por categoría</h2>
          <ul className="lista-simple">
            {t.por_categoria.map((c) => (
              <li key={c.name}>{c.name}: <b>{c.n}</b></li>
            ))}
          </ul>
        </section>

      </div>
    </>
  );
}
