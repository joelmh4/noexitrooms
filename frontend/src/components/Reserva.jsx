import { useEffect, useState } from "react";
import { Link } from "react-router";
import Aviso from "./Aviso";
import Campo from "./Campo";
import { useAuth } from "../context/AuthContext";
import { apiGet, apiPost } from "../api/api";
import { fechaIso, precio } from "../utils/datos";

// Formulario de la ficha de la sala para reservar día y hora
export default function Reserva({ sala }) {
  const { user } = useAuth();
  const hoy = fechaIso();
  const [fecha, setFecha] = useState(hoy);
  const [horas, setHoras] = useState([]);
  const [hora, setHora] = useState("");
  const [jugadores, setJugadores] = useState(Math.min(sala.max_players, Math.max(sala.min_players, 4)));
  const [mensaje, setMensaje] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Cada vez que cambia el día pedimos las horas libres de ese día
  async function cargarHoras() {
    try {
      const dias = await apiGet(`/rooms/${sala.id}/slots?from=${fecha}&days=1`);
      const libres = dias.length ? dias[0].horas.filter((h) => h.estado === "libre") : [];
      setHoras(libres);
      setHora(libres.length ? libres[0].starts_at : "");
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  useEffect(() => {
    cargarHoras();
  }, [sala.id, fecha]);

  async function reservar(e) {
    e.preventDefault();
    const numero = Number(jugadores);
    if (!hora) {
      setMensaje({ tipo: "error", texto: "Elige una hora libre." });
      return;
    }
    if (numero < sala.min_players || numero > sala.max_players) {
      setMensaje({ tipo: "error", texto: `Tienen que ser entre ${sala.min_players} y ${sala.max_players} jugadores.` });
      return;
    }
    setEnviando(true);
    try {
      await apiPost("/bookings", { room_id: sala.id, starts_at: hora, players: numero });
      setMensaje({ tipo: "ok", texto: `Reserva hecha para el ${new Date(fecha + "T00:00:00").toLocaleDateString("es-ES")} a las ${hora.slice(11, 16)}. Queda pendiente hasta que la confirmemos (la verás en Mis tickets).` });
      cargarHoras();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
    setEnviando(false);
  }

  return (
    <section className="reserva" id="reservar" aria-labelledby="titulo-reserva">
      <span className="etiqueta-superior">Reserva online</span>
      <h2 id="titulo-reserva">Elegid día y hora</h2>

      <form className="tarjeta formulario" onSubmit={reservar} noValidate>
        <div className="fila" style={{ alignItems: "start" }}>
          <Campo id="r-fecha" label="Día" style={{ flex: 1 }}>
            <input id="r-fecha" type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Campo>
          <Campo id="r-hora" label="Hora" style={{ flex: 1 }}>
            <select id="r-hora" value={hora} onChange={(e) => setHora(e.target.value)}>
              {horas.length === 0 && <option value="">No quedan horas libres</option>}
              {horas.map((h) => (
                <option key={h.starts_at} value={h.starts_at}>{h.hora}</option>
              ))}
            </select>
          </Campo>
          <Campo id="r-jugadores" label={`Jugadores (${sala.min_players}-${sala.max_players})`} style={{ flex: 1 }}>
            <input id="r-jugadores" type="number" min={sala.min_players} max={sala.max_players} value={jugadores} onChange={(e) => setJugadores(e.target.value)} />
          </Campo>
        </div>

        {!user && (
          <Link className="boton boton-primario" to="/login" state={{ volver: "/salas/" + sala.slug }}>Inicia sesión para reservar</Link>
        )}
        {user && user.role !== "cliente" && (
          <p className="texto-suave">Las reservas las hacen los clientes. Entra con una cuenta de cliente para probarlo.</p>
        )}
        {user && user.role === "cliente" && (
          <button type="submit" className="boton boton-primario" disabled={enviando || !hora}>
            Reservar por {precio(Number(jugadores) * sala.price_per_person)}
          </button>
        )}
      </form>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
    </section>
  );
}
