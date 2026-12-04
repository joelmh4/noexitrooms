import { Fragment, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Aviso from "../components/Aviso";
import Campo from "../components/Campo";
import { useAuth } from "../context/AuthContext";
import { apiGet, apiPost } from "../api/api";

// La usan el cliente (/nuevo-ticket) y el admin (/admin/nuevo-ticket)
export default function NuevoTicket() {
  const { user } = useAuth();
  const [mensaje, setMensaje] = useState(null);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const esAdmin = user.role === "admin";

  const [categorias, setCategorias] = useState([]);
  const [salas, setSalas] = useState([]);
  const [form, setForm] = useState({ subject: "", category_id: "", room_id: "", priority: "media", description: "" });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    document.title = "Nuevo ticket · NoExitRooms";
    Promise.all([apiGet("/categories"), apiGet("/rooms")])
      .then(([cats, rooms]) => {
        setCategorias(cats);
        setSalas(rooms);

        // Rellenamos el formulario si venimos de una sala, del bono de la portada o de "bonos regalo"
        const categoria = (inicio) => cats.find((c) => c.name.startsWith(inicio))?.id || "";
        const desdeSala = rooms.find((s) => s.slug === params.get("sala"));
        if (desdeSala) {
          setForm((f) => ({ ...f, room_id: desdeSala.id, category_id: categoria("Reservas"), subject: "Reserva en " + desdeSala.name }));
        }
        if (params.get("bono") === "NOEXIT-1974") {
          setForm((f) => ({
            ...f,
            category_id: categoria("Bonos"),
            subject: "Canjear código NOEXIT-1974",
            description: "He abierto el candado de la portada y quiero canjear el código NOEXIT-1974 (10 % de descuento en nuestra primera sala).",
          }));
        }
        if (params.get("regalo")) {
          setForm((f) => ({ ...f, category_id: categoria("Bonos"), subject: "Quiero regalar un bono" }));
        }
      })
      .catch((err) => setMensaje({ tipo: "error", texto: err.message }));
  }, []);

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    const nuevos = {};
    if (form.subject.trim().length < 5) nuevos.subject = "El asunto necesita al menos 5 caracteres.";
    if (!form.category_id) nuevos.category_id = "Elige una categoría.";
    if (form.description.trim().length < 20) nuevos.description = "Cuéntanos un poco más (mínimo 20 caracteres).";
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      const ticket = await apiPost("/tickets", {
        subject: form.subject,
        category_id: Number(form.category_id),
        room_id: form.room_id ? Number(form.room_id) : null,
        priority: form.priority,
        description: form.description,
      });
      const texto = esAdmin ? "Ticket creado." : "Ticket creado. Te responderemos lo antes posible.";
      navigate((esAdmin ? "/soporte/" : "/mis-tickets/") + ticket.id, { state: { mensaje: texto } });
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
      setEnviando(false);
    }
  };

  return (
    <>
      <div className="cabecera-pagina"><h1 style={{ fontSize: "2rem" }}>Nuevo ticket</h1></div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <form className="tarjeta formulario" onSubmit={onSubmit} noValidate style={{ maxWidth: 760 }}>
        <Campo id="subject" label="Asunto" error={errores.subject} ayuda="Resume tu consulta en una frase.">
          <input id="subject" name="subject" maxLength="150" value={form.subject} onChange={cambiar} />
        </Campo>
        <div className="fila" style={{ alignItems: "start" }}>
          <Campo id="category_id" label="Categoría" error={errores.category_id} style={{ flex: 1, minWidth: 220 }}>
            <select id="category_id" name="category_id" value={form.category_id} onChange={cambiar}>
              <option value="">Elige una categoría</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Campo>
          <Campo id="room_id" label="Sala (opcional)" style={{ flex: 1, minWidth: 220 }}>
            <select id="room_id" name="room_id" value={form.room_id} onChange={cambiar}>
              <option value="">Ninguna en concreto</option>
              {salas.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Campo>
        </div>
        <fieldset className="campo" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="etiqueta" style={{ marginBottom: 6 }}>Prioridad</legend>
          <div className="grupo-botones">
            {["baja", "media", "alta"].map((p) => (
              <Fragment key={p}>
                <input type="radio" id={"p-" + p} name="priority" value={p} checked={form.priority === p} onChange={cambiar} />
                <label className="boton boton-secundario boton-pequeno" htmlFor={"p-" + p}>{p[0].toUpperCase() + p.slice(1)}</label>
              </Fragment>
            ))}
          </div>
        </fieldset>
        <Campo id="description" label="Descripción" error={errores.description} ayuda={`${form.description.length} / 2000`}>
          <textarea id="description" name="description" maxLength="2000" placeholder="Cuéntanos qué necesitas: fecha, número de personas, código del bono…" value={form.description} onChange={cambiar}></textarea>
        </Campo>
        <div className="fila" style={{ justifyContent: "flex-end" }}>
          <Link className="boton boton-secundario" to={esAdmin ? "/admin/tickets" : "/mis-tickets"}>Cancelar</Link>
          <button className="boton boton-primario" type="submit" disabled={enviando}>Enviar ticket</button>
        </div>
      </form>
    </>
  );
}
