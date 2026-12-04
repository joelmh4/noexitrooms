import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { Send } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Historial from "../components/Historial";
import { ChipEstado, ChipPrioridad } from "../components/Chips";
import { useAuth } from "../context/AuthContext";
import { apiGet, apiPatch, apiPost } from "../api/api";
import { ESTADOS, PRIORIDADES, codigoTicket, fechaHora, iniciales } from "../utils/datos";

// Ticket visto por el agente o el admin: responder, notas internas, estado, prioridad y asignar
export default function GestionTicket() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [mensaje, setMensaje] = useState(location.state?.mensaje ? { tipo: "ok", texto: location.state.mensaje } : null);
  const esAdmin = user.role === "admin";
  const volver = esAdmin ? ["/admin/tickets", "Todos los tickets"] : ["/soporte", "Mis tickets"];

  const [ticket, setTicket] = useState(null);
  const [agentes, setAgentes] = useState([]);
  const [error, setError] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [interna, setInterna] = useState(false);
  const [errorRespuesta, setErrorRespuesta] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargar() {
    try {
      const t = await apiGet("/tickets/" + id);
      setTicket(t);
      document.title = codigoTicket(t.id) + " · Soporte · NoExitRooms";
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
    // Solo el admin puede ver la lista de agentes para asignar
    if (esAdmin) {
      apiGet("/users?role=agente").then((lista) => setAgentes(lista.filter((u) => u.is_active)));
    }
  }, [id]);

  // Guarda un cambio, avisa y vuelve a cargar el ticket
  async function guardar(peticion, texto) {
    try {
      await peticion();
      setMensaje({ tipo: "ok", texto: texto });
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
    await cargar();
  }

  async function enviar(e) {
    e.preventDefault();
    if (!respuesta.trim()) {
      setErrorRespuesta("Escribe un mensaje antes de enviar.");
      return;
    }
    setErrorRespuesta("");
    setEnviando(true);
    await guardar(
      () => apiPost(`/tickets/${id}/messages`, { body: respuesta, is_internal: interna }),
      interna ? "Nota interna guardada." : "Respuesta enviada."
    );
    setRespuesta("");
    setInterna(false);
    setEnviando(false);
  }

  if (error) {
    return (
      <div className="pila">
        <Aviso tipo="error">{error}</Aviso>
        <Link className="boton boton-secundario" to={volver[0]}>Volver</Link>
      </div>
    );
  }
  if (!ticket) return <Cargando texto="Cargando ticket…" />;

  const t = ticket;
  // El agente no puede cerrar tickets (solo el admin o el cliente)
  const estados = Object.entries(ESTADOS).filter(([valor]) => esAdmin || valor !== "cerrado" || t.status === "cerrado");

  return (
    <div className="pila">
      <Link to={volver[0]} className="subtexto">← {volver[1]}</Link>
      <div className="cabecera-pagina">
        <div className="pila" style={{ gap: 6 }}>
          <span className="codigo-ticket">{codigoTicket(t.id)} · {t.categoria}</span>
          <h1 style={{ fontSize: "1.8rem" }}>{t.subject}</h1>
        </div>
        <div className="fila"><ChipPrioridad prioridad={t.priority} /> <ChipEstado estado={t.status} /></div>
      </div>

      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <div className="detalle">
        <div className="pila">
          <section className="tarjeta">
            <h2 className="tarjeta-titulo">Historial</h2>
            <Historial ticket={t} verInternas={true} />
          </section>
          {t.status !== "cerrado" && (
            <form className="tarjeta formulario" onSubmit={enviar} noValidate>
              <div className={"campo" + (errorRespuesta ? " con-error" : "")}>
                <label htmlFor="respuesta">Responder al cliente</label>
                <textarea id="respuesta" maxLength="2000" placeholder="Escribe la respuesta…" value={respuesta} onChange={(e) => setRespuesta(e.target.value)}></textarea>
                {errorRespuesta && <span className="ayuda">{errorRespuesta}</span>}
              </div>
              <div className="fila-entre">
                <label className="casilla">
                  <input type="checkbox" checked={interna} onChange={(e) => setInterna(e.target.checked)} /> Nota interna (el cliente no la ve)
                </label>
                <button className="boton boton-primario" type="submit" disabled={enviando}><Send /> Enviar</button>
              </div>
            </form>
          )}
        </div>

        <aside className="pila">
          <section className="tarjeta">
            <h2 className="tarjeta-titulo">Cliente</h2>
            <div className="fila"><span className="avatar">{iniciales(t.cliente.name)}</span><strong>{t.cliente.name}</strong></div>
            <dl className="datos-ticket">
              {t.sala && (<><dt>Sala</dt><dd>{t.sala.name}</dd></>)}
              <dt>Creado</dt><dd>{fechaHora(t.created_at)}</dd>
              <dt>Actualizado</dt><dd>{fechaHora(t.updated_at)}</dd>
            </dl>
          </section>
          <section className="tarjeta formulario">
            <h2 className="tarjeta-titulo">Gestión</h2>
            {esAdmin ? (
              <div className="campo">
                <label htmlFor="agente">Agente asignado</label>
                <select id="agente" value={t.agent_id || ""} onChange={(e) => guardar(
                  () => apiPatch(`/tickets/${id}/assign`, { agent_id: Number(e.target.value) || null }),
                  e.target.value ? "Ticket asignado." : "Ticket sin asignar."
                )}>
                  <option value="">Sin asignar</option>
                  {agentes.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
            ) : (
              <dl className="datos-ticket"><dt>Agente</dt><dd>{t.agente?.name}</dd></dl>
            )}
            <div className="campo">
              <label htmlFor="estado">Estado</label>
              <select id="estado" value={t.status} onChange={(e) => guardar(
                () => apiPatch(`/tickets/${id}/status`, { status: e.target.value }),
                "Estado cambiado a " + ESTADOS[e.target.value] + "."
              )}>
                {estados.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="prioridad">Prioridad</label>
              <select id="prioridad" value={t.priority} onChange={(e) => guardar(
                () => apiPatch(`/tickets/${id}`, { priority: e.target.value }),
                "Prioridad cambiada a " + PRIORIDADES[e.target.value] + "."
              )}>
                {Object.entries(PRIORIDADES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
