import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { Send } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Confirmar from "../components/Confirmar";
import Historial from "../components/Historial";
import { ChipEstado, ChipPrioridad } from "../components/Chips";
import { apiGet, apiPatch, apiPost } from "../api/api";
import { codigoTicket, fechaHora } from "../utils/datos";

// Ticket visto por el cliente
export default function Ticket() {
  const { id } = useParams();
  const location = useLocation();
  const [mensaje, setMensaje] = useState(location.state?.mensaje ? { tipo: "ok", texto: location.state.mensaje } : null);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [errorRespuesta, setErrorRespuesta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pregunta, setPregunta] = useState(null);

  async function cargar() {
    try {
      const t = await apiGet("/tickets/" + id);
      setTicket(t);
      document.title = codigoTicket(t.id) + " · NoExitRooms";
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargar();
  }, [id]);

  async function enviar(e) {
    e.preventDefault();
    if (!respuesta.trim()) {
      setErrorRespuesta("Escribe un mensaje antes de enviar.");
      return;
    }
    setErrorRespuesta("");
    setEnviando(true);
    try {
      await apiPost(`/tickets/${id}/messages`, { body: respuesta, is_internal: false });
      setRespuesta("");
      setMensaje({ tipo: "ok", texto: "Mensaje enviado." });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
    setEnviando(false);
  }

  async function cambiarEstado(estado) {
    try {
      await apiPatch(`/tickets/${id}/status`, { status: estado });
      setMensaje({ tipo: "ok", texto: estado === "cerrado" ? "Ticket cerrado. ¡Gracias!" : "Ticket reabierto." });
      cargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  if (error) {
    return (
      <div className="pila">
        <Aviso tipo="error">{error}</Aviso>
        <Link className="boton boton-secundario" to="/mis-tickets">Volver a mis tickets</Link>
      </div>
    );
  }
  if (!ticket) return <Cargando texto="Cargando ticket…" />;

  const t = ticket;

  return (
    <div className="pila">
      <Link to="/mis-tickets" className="subtexto">← Mis tickets</Link>
      <div className="cabecera-pagina">
        <div className="pila" style={{ gap: 6 }}>
          <span className="codigo-ticket">{codigoTicket(t.id)}</span>
          <h1 style={{ fontSize: "1.8rem" }}>{t.subject}</h1>
        </div>
        <ChipEstado estado={t.status} />
      </div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      {t.status === "pendiente_cliente" && <Aviso tipo="aviso">El equipo está esperando tu respuesta para seguir.</Aviso>}

      <div className="detalle">
        <div className="pila">
          <section className="tarjeta">
            <h2 className="tarjeta-titulo">Conversación</h2>
            <Historial ticket={t} verInternas={false} />
          </section>
          {t.status !== "cerrado" ? (
            <form className="tarjeta formulario" onSubmit={enviar} noValidate>
              <div className={"campo" + (errorRespuesta ? " con-error" : "")}>
                <label htmlFor="respuesta">Responder</label>
                <textarea id="respuesta" maxLength="2000" placeholder="Escribe tu mensaje…" value={respuesta} onChange={(e) => setRespuesta(e.target.value)}></textarea>
                {errorRespuesta && <span className="ayuda">{errorRespuesta}</span>}
              </div>
              <div className="fila" style={{ justifyContent: "flex-end" }}>
                <button className="boton boton-primario" type="submit" disabled={enviando}><Send /> Enviar</button>
              </div>
            </form>
          ) : (
            <Aviso tipo="info">Este ticket está cerrado. Si necesitas algo más, abre un ticket nuevo.</Aviso>
          )}
        </div>

        <aside className="tarjeta">
          <h2 className="tarjeta-titulo">Datos del ticket</h2>
          <dl className="datos-ticket">
            <dt>Estado</dt><dd><ChipEstado estado={t.status} /></dd>
            <dt>Prioridad</dt><dd><ChipPrioridad prioridad={t.priority} /></dd>
            <dt>Categoría</dt><dd>{t.categoria}</dd>
            {t.sala && (<><dt>Sala</dt><dd><Link to={"/salas/" + t.sala.slug}>{t.sala.name}</Link></dd></>)}
            <dt>Atendido por</dt><dd>{t.agente ? t.agente.name : "Pendiente de asignar"}</dd>
            <dt>Creado</dt><dd>{fechaHora(t.created_at)}</dd>
            <dt>Actualizado</dt><dd>{fechaHora(t.updated_at)}</dd>
          </dl>
          {t.status === "resuelto" && (
            <>
              <Aviso tipo="info">El equipo ha marcado el ticket como resuelto. ¿Está todo bien?</Aviso>
              <button className="boton boton-primario boton-bloque" onClick={() => setPregunta({
                titulo: "Cerrar el ticket",
                texto: "Si lo cierras ya no podrás escribir en él. Si más adelante necesitas algo, abre un ticket nuevo.",
                boton: "Cerrar ticket",
                onSi: () => cambiarEstado("cerrado"),
              })}>Sí, cerrar el ticket</button>
              <button className="boton boton-secundario boton-bloque" onClick={() => setPregunta({
                titulo: "Reabrir el ticket",
                texto: "El equipo volverá a revisarlo. Cuéntanos qué falta en un mensaje.",
                boton: "Reabrir",
                onSi: () => cambiarEstado("abierto"),
              })}>No, sigue sin resolver</button>
            </>
          )}
        </aside>
      </div>

      {pregunta && <Confirmar {...pregunta} onCerrar={() => setPregunta(null)} />}
    </div>
  );
}
