import { useEffect, useState } from "react";
import { Link } from "react-router";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import { ChipEstado, ChipPrioridad } from "../components/Chips";
import { useToast } from "../context/ToastContext";
import { apiGet, apiPatch } from "../api/api";
import { ESTADOS, codigoTicket, fechaHora, fechaIso, iniciales } from "../utils/datos";

const URGENCIA = ["alta", "media", "baja"];

// Variable CSS del color de cada estado
const colorEstado = (e) => {
  if (e === "en_curso") return "var(--estado-en-curso)";
  if (e === "pendiente_cliente") return "var(--estado-pendiente)";
  return `var(--estado-${e})`;
};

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
  const mostrarToast = useToast();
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
      mostrarToast("ok", `${codigoTicket(ticketId)} asignado a ${agente.name}.`);
      cargar();
    } catch (err) {
      mostrarToast("error", err.message);
    }
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!stats) return <Cargando texto="Cargando métricas…" />;

  const t = stats.tickets;
  const horas = t.horas_medias_hasta_resolver;
  let tiempo = "—";
  if (horas !== null) tiempo = horas < 48 ? String(horas).replace(".", ",") + " h" : Math.round(horas / 24) + " d";

  const estados = Object.entries(t.por_estado);
  const maxPrioridad = Math.max(1, ...Object.values(t.activos_por_prioridad));
  const maxCarga = Math.max(1, ...stats.agentes.map((a) => a.activos));
  const maxCategoria = Math.max(1, ...t.por_categoria.map((c) => c.n));

  // Tickets creados cada uno de los últimos 7 días
  const porDia = {};
  t.creados_ultimos_7_dias.forEach((d) => (porDia[d.dia] = d.n));
  const dias = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    dias.push({
      n: porDia[fechaIso(d)] || 0,
      letra: d.toLocaleDateString("es-ES", { weekday: "narrow" }),
      nombre: d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }),
    });
  }
  const maxDia = Math.max(1, ...dias.map((d) => d.n));
  const totalSemana = dias.reduce((suma, d) => suma + d.n, 0);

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
              <div className="barra-apilada" role="img" aria-label={estados.map(([e, n]) => `${ESTADOS[e]}: ${n}`).join(", ")}>
                {estados.filter(([, n]) => n > 0).map(([e, n]) => (
                  <span key={e} style={{ flex: n, "--c": colorEstado(e) }} title={`${ESTADOS[e]}: ${n}`}></span>
                ))}
              </div>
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
          <div className="barras-lista">
            {URGENCIA.map((p) => (
              <div key={p} className="barra-fila">
                <ChipPrioridad prioridad={p} />
                <span className="barra-pista"><span style={{ width: (t.activos_por_prioridad[p] / maxPrioridad) * 100 + "%", "--c": `var(--prioridad-${p})` }}></span></span>
                <b>{t.activos_por_prioridad[p]}</b>
              </div>
            ))}
          </div>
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
          <div className="pila">
            {stats.agentes.length === 0 && <p className="vacio">No hay agentes activos.</p>}
            {stats.agentes.map((a) => (
              <div key={a.id || a.name} className="agente-carga">
                <div className="fila-entre">
                  <span className="fila" style={{ gap: 10 }}><span className="avatar">{iniciales(a.name)}</span><b>{a.name}</b></span>
                  <span className="subtexto">{a.resueltos} {a.resueltos === 1 ? "resuelto" : "resueltos"}</span>
                </div>
                <span className="barra-pista" role="img" aria-label={`${a.activos} activos, ${a.pendientes_cliente} esperando al cliente`}>
                  <span style={{ width: ((a.activos - a.pendientes_cliente) / maxCarga) * 100 + "%", "--c": "var(--estado-en-curso)" }}></span>
                  <span style={{ width: (a.pendientes_cliente / maxCarga) * 100 + "%", "--c": "var(--estado-pendiente)" }}></span>
                </span>
                <span className="subtexto">
                  {a.activos} {a.activos === 1 ? "activo" : "activos"}
                  {a.pendientes_cliente > 0 && ` · ${a.pendientes_cliente} esperando al cliente`}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="modulo modulo-ancho" aria-labelledby="t-categorias">
          <h2 className="modulo-titulo" id="t-categorias">Tickets por categoría</h2>
          <div className="barras-lista">
            {t.por_categoria.map((c) => (
              <div key={c.name} className="barra-fila barra-fila-texto">
                <span>{c.name}</span>
                <span className="barra-pista"><span style={{ width: (c.n / maxCategoria) * 100 + "%", "--c": "var(--color-neon)" }}></span></span>
                <b>{c.n}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="modulo" aria-labelledby="t-semana">
          <h2 className="modulo-titulo" id="t-semana">Creados esta semana</h2>
          <div className="columnas" role="img" aria-label={dias.map((d) => `${d.nombre}: ${d.n}`).join(", ")}>
            {dias.map((d, i) => (
              <span key={i} className={"columna" + (i === 6 ? " hoy" : "")} title={`${d.nombre}: ${d.n}`}>
                <b>{d.n || ""}</b>
                <i style={{ height: Math.max(4, (d.n / maxDia) * 100) + "%" }}></i>
                <small>{d.letra}</small>
              </span>
            ))}
          </div>
          <p className="subtexto">{totalSemana} tickets nuevos en los últimos 7 días</p>
        </section>
      </div>
    </>
  );
}
