import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Campo from "../components/Campo";
import { apiGet, apiPost, apiPut } from "../api/api";
import { NIVELES, TEMATICAS } from "../utils/datos";

const SALA_VACIA = {
  name: "", tagline: "", theme: "Humor", difficulty: 1, duration_min: "", min_players: "", max_players: "",
  price_per_person: "", min_age: 0, description: "", challenges: "", is_active: true,
};

// Sirve para /admin/salas/nueva y para /admin/salas/:id/editar
export default function AdminSalaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(SALA_VACIA);
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(Boolean(id));
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = (id ? "Editar sala" : "Nueva sala") + " · NoExitRooms";
    if (!id) return;
    apiGet("/rooms?all=1")
      .then((salas) => {
        const sala = salas.find((s) => s.id === Number(id));
        if (!sala) {
          setError("Esa sala no existe.");
          return;
        }
        const datos = {};
        for (const campo in SALA_VACIA) datos[campo] = sala[campo] ?? "";
        setForm(datos);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [id]);

  function cambiar(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function guardar(e) {
    e.preventDefault();
    const datos = {
      ...form,
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      challenges: form.challenges.trim(),
      difficulty: Number(form.difficulty),
      duration_min: Number(form.duration_min),
      min_players: Number(form.min_players),
      max_players: Number(form.max_players),
      price_per_person: Number(form.price_per_person),
      min_age: Number(form.min_age || 0),
    };

    const nuevos = {};
    if (datos.name.length < 3) nuevos.name = "Mínimo 3 caracteres.";
    if (!(datos.duration_min >= 15 && datos.duration_min <= 180)) nuevos.duration_min = "Entre 15 y 180 minutos.";
    if (!(datos.min_players >= 1)) nuevos.min_players = "Al menos 1.";
    if (!(datos.max_players >= datos.min_players)) nuevos.max_players = "No puede ser menor que el mínimo.";
    if (form.price_per_person === "" || !(datos.price_per_person >= 0)) nuevos.price_per_person = "Escribe un precio.";
    if (!(datos.min_age >= 0 && datos.min_age <= 99)) nuevos.min_age = "Entre 0 y 99.";
    if (datos.description.length < 20) nuevos.description = "Mínimo 20 caracteres.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    try {
      if (id) await apiPut("/rooms/" + id, datos);
      else await apiPost("/rooms", datos);
      navigate("/admin/salas", { state: { mensaje: id ? "Sala guardada." : "Sala creada." } });
    } catch (err) {
      setErrores({ name: err.message });
    }
  }

  if (cargando) return <Cargando texto="Cargando sala…" />;
  if (error) return <Aviso tipo="error">{error} <Link to="/admin/salas">Volver a salas</Link></Aviso>;

  return (
    <>
      <p><Link to="/admin/salas">← Volver a salas</Link></p>
      <div className="cabecera-pagina"><h1 style={{ fontSize: "2rem" }}>{id ? "Editar sala" : "Nueva sala"}</h1></div>
      <div className="tarjeta" style={{ maxWidth: 760 }}>
      <form className="formulario" onSubmit={guardar} noValidate>
        <Campo id="s-name" label="Nombre" error={errores.name}>
          <input id="s-name" name="name" maxLength="100" value={form.name} onChange={cambiar} />
        </Campo>
        <Campo id="s-tagline" label="Lema">
          <input id="s-tagline" name="tagline" maxLength="150" value={form.tagline} onChange={cambiar} />
        </Campo>
        <div className="fila" style={{ alignItems: "start" }}>
          <Campo id="s-theme" label="Temática" style={{ flex: 1 }}>
            <select id="s-theme" name="theme" value={form.theme} onChange={cambiar}>
              {TEMATICAS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo id="s-difficulty" label="Dificultad" style={{ flex: 1 }}>
            <select id="s-difficulty" name="difficulty" value={form.difficulty} onChange={cambiar}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} · {NIVELES[n]}</option>)}
            </select>
          </Campo>
        </div>
        <div className="fila" style={{ alignItems: "start" }}>
          <Campo id="s-duration" label="Duración (min)" error={errores.duration_min} style={{ flex: 1 }}>
            <input id="s-duration" name="duration_min" type="number" min="15" max="180" value={form.duration_min} onChange={cambiar} />
          </Campo>
          <Campo id="s-min" label="Jugadores mín." error={errores.min_players} style={{ flex: 1 }}>
            <input id="s-min" name="min_players" type="number" min="1" value={form.min_players} onChange={cambiar} />
          </Campo>
          <Campo id="s-max" label="Jugadores máx." error={errores.max_players} style={{ flex: 1 }}>
            <input id="s-max" name="max_players" type="number" min="1" value={form.max_players} onChange={cambiar} />
          </Campo>
        </div>
        <div className="fila" style={{ alignItems: "start" }}>
          <Campo id="s-price" label="Precio por persona (€)" error={errores.price_per_person} style={{ flex: 1 }}>
            <input id="s-price" name="price_per_person" type="number" min="0" step="0.5" value={form.price_per_person} onChange={cambiar} />
          </Campo>
          <Campo id="s-age" label="Edad mínima" error={errores.min_age} style={{ flex: 1 }}>
            <input id="s-age" name="min_age" type="number" min="0" max="99" value={form.min_age} onChange={cambiar} />
          </Campo>
        </div>
        <Campo id="s-description" label="Descripción" error={errores.description}>
          <textarea id="s-description" name="description" value={form.description} onChange={cambiar}></textarea>
        </Campo>
        <Campo id="s-challenges" label="Pruebas de la sala (una por línea)">
          <textarea id="s-challenges" name="challenges" rows="3" maxLength="2000" value={form.challenges} onChange={cambiar}></textarea>
        </Campo>
        <label className="casilla">
          <input type="checkbox" name="is_active" checked={form.is_active} onChange={cambiar} /> Sala activa (sale en el catálogo)
        </label>
        <div className="fila" style={{ justifyContent: "flex-end" }}>
          <button className="boton boton-secundario" type="button" onClick={() => navigate("/admin/salas")}>Cancelar</button>
          <button className="boton boton-primario" type="submit">Guardar sala</button>
        </div>
      </form>
      </div>
    </>
  );
}
