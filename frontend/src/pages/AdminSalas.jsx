import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Campo from "../components/Campo";
import Confirmar from "../components/Confirmar";
import Ventana from "../components/Ventana";
import { Dificultad, Pastilla } from "../components/Chips";
import { useToast } from "../context/ToastContext";
import { apiDelete, apiGet, apiPost, apiPut } from "../api/api";
import { NIVELES, TEMATICAS, precio } from "../utils/datos";

const SALA_VACIA = {
  name: "", tagline: "", theme: "Humor", difficulty: 1, duration_min: "", min_players: "", max_players: "",
  price_per_person: "", min_age: 0, description: "", challenges: "", is_active: true,
};

export default function AdminSalas() {
  const mostrarToast = useToast();
  const [salas, setSalas] = useState(null);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null); // null = cerrada, {} = nueva, sala = editar
  const [form, setForm] = useState(SALA_VACIA);
  const [errores, setErrores] = useState({});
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

  function abrir(sala) {
    setEditando(sala || {});
    setErrores({});
    if (!sala) {
      setForm(SALA_VACIA);
    } else {
      const datos = {};
      for (const campo in SALA_VACIA) datos[campo] = sala[campo] ?? "";
      setForm(datos);
    }
  }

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
      if (editando.id) await apiPut("/rooms/" + editando.id, datos);
      else await apiPost("/rooms", datos);
      mostrarToast("ok", editando.id ? "Sala guardada." : "Sala creada.");
      setEditando(null);
      cargar();
    } catch (err) {
      setErrores({ name: err.message });
    }
  }

  async function activar(sala) {
    try {
      await apiPut("/rooms/" + sala.id, { ...sala, is_active: !sala.is_active });
      mostrarToast("ok", sala.is_active ? "Sala desactivada: ya no sale en el catálogo." : "Sala activada.");
      cargar();
    } catch (err) {
      mostrarToast("error", err.message);
    }
  }

  async function borrarSala(sala) {
    try {
      await apiDelete("/rooms/" + sala.id);
      mostrarToast("ok", "Sala borrada.");
      cargar();
    } catch (err) {
      mostrarToast("error", err.message);
    }
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!salas) return <Cargando texto="Cargando salas…" />;

  return (
    <>
      <div className="cabecera-pagina">
        <h1 style={{ fontSize: "2rem" }}>Salas</h1>
        <button className="boton boton-primario" type="button" onClick={() => abrir(null)}><Plus /> Nueva sala</button>
      </div>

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
                    <button className="boton boton-secundario boton-pequeno" onClick={() => abrir(s)}>Editar</button>
                    <button className="boton boton-secundario boton-pequeno" onClick={() => activar(s)}>{s.is_active ? "Desactivar" : "Activar"}</button>
                    <button className="boton boton-peligro boton-pequeno" aria-label={"Borrar " + s.name} onClick={() => setBorrar(s)}><Trash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editando && (
        <Ventana titulo={editando.id ? "Editar sala" : "Nueva sala"} onCerrar={() => setEditando(null)} ancho="min(720px, calc(100% - 32px))">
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
              <button className="boton boton-secundario" type="button" onClick={() => setEditando(null)}>Cancelar</button>
              <button className="boton boton-primario" type="submit">Guardar sala</button>
            </div>
          </form>
        </Ventana>
      )}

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
