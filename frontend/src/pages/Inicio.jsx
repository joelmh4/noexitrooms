import { useEffect, useState } from "react";
import { Link } from "react-router";
import TarjetaSala from "../components/TarjetaSala";
import Cargando from "../components/Cargando";
import Aviso from "../components/Aviso";
import { apiGet } from "../api/api";
import { IMG, fotoSala } from "../utils/datos";

const NIVELES_MIEDO = ["Nada", "Un poco", "Lo justo", "Mucho", "Sin límite"];

const PASOS = [
  ["candado", "01", "Elige sala", "Filtra por temática, dificultad y número de jugadores."],
  ["grupo", "02", "Reúne al grupo", "De 2 a 7 personas según la sala. Cuantos más cerebros, mejor."],
  ["calendario", "03", "Reserva", "Elige día y hora y te lo confirmamos por ticket desde tu área."],
  ["idea", "04", "Resuelve", "Enigmas, candados y pistas escondidas que cuentan la historia."],
  ["reloj", "05", "Contra el reloj", "60 minutos (o 150 en San Tomás). El reloj no espera a nadie."],
  ["salida", "06 · Salida", "Escapa", "Abrid la última puerta y salid a por la foto de grupo."],
];

export default function Inicio() {
  const [salas, setSalas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [segundos, setSegundos] = useState(60 * 60);
  const [miedo, setMiedo] = useState(3);

  useEffect(() => {
    document.title = "NoExitRooms · Escape rooms en Madrid";
    apiGet("/rooms")
      .then(setSalas)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  // Cuenta atrás de la portada
  useEffect(() => {
    const intervalo = setInterval(() => {
      setSegundos((s) => (s > 0 ? s - 1 : 60 * 60));
    }, 1000);
    return () => clearInterval(intervalo);
  }, []);

  const minutos = String(Math.floor(segundos / 60)).padStart(2, "0");
  const segs = String(segundos % 60).padStart(2, "0");

  // La linterna de la portada sigue al ratón
  function moverFoco(e) {
    const caja = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--foco-x", `${e.clientX - caja.left}px`);
    e.currentTarget.style.setProperty("--foco-y", `${e.clientY - caja.top}px`);
  }

  // Sala recomendada según la palanca: la de dificultad más parecida
  const recomendada = [...salas].sort(
    (a, b) => Math.abs(a.difficulty - miedo) - Math.abs(b.difficulty - miedo) || b.difficulty - a.difficulty
  )[0];

  return (
    <>
      <section className="portada" id="portada" onMouseMove={moverFoco}>
        <div className="contenedor">
          <div className="portada-texto">
            <span className="etiqueta-superior">Escape rooms en Madrid</span>
            <h1>
              <span className="titular-1">No hay salida.</span>{" "}
              <span className="titular-2" data-texto="Hasta que la encuentras.">Hasta que la encuentras.</span>
            </h1>
            <p className="portada-entra">Seis salas, sesenta minutos (o ciento cincuenta, si os atrevéis con San Tomás) y un equipo que sale por la puerta o se queda dentro para siempre.</p>
            <div className="fila portada-entra">
              <Link className="boton boton-primario" to="/salas">Ver las salas</Link>
              <Link className="boton boton-secundario" to="/ayuda">¿Cómo funciona?</Link>
            </div>
            <p className="bono-portada portada-entra">
              Primera visita: un 10 % menos con el código <Link to="/nuevo-ticket?bono=NOEXIT-1974"><code>NOEXIT-1974</code></Link>
            </p>
          </div>
          <div className="portada-reloj" aria-label="Cuenta atrás de una partida">
            <p className="reloj-etiqueta"><span className="piloto-rojo" aria-hidden="true"></span>La cuenta atrás ya ha empezado</p>
            <p className={"reloj-digitos" + (segundos < 60 ? " ultimo-minuto" : "")} role="timer">{minutos}:{segs}</p>
            <p className="reloj-pie">La puerta se cierra. El reloj no espera.</p>
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="fila-entre">
            <div className="pila" style={{ gap: 8 }}><span className="etiqueta-superior">Salas destacadas</span><h2>Elegid vuestra pesadilla</h2></div>
            <Link to="/salas">Ver todas las salas →</Link>
          </div>
          {error && <Aviso tipo="error">{error}</Aviso>}
          <div className="rejilla-salas tres">
            {cargando ? <Cargando texto="Cargando salas…" /> : salas.slice(0, 3).map((s) => <TarjetaSala key={s.id} sala={s} />)}
          </div>
        </div>
      </section>

      <section className="seccion medidor" aria-labelledby="titulo-miedo">
        <div className="contenedor">
          <div className="medidor-rejilla">
            <div className="medidor-control">
              <span className="etiqueta-superior">Antes de reservar</span>
              <h2 id="titulo-miedo">¿Cuánto aguantáis?</h2>
              <p className="texto-suave">Mueve la palanca y te decimos qué puerta abrir.</p>
              <label className="medidor-palanca" htmlFor="nivel-miedo">
                <span className="solo-lectores">Nivel de dificultad que buscáis</span>
                <input
                  type="range" id="nivel-miedo" min="1" max="5" step="1"
                  value={miedo}
                  onChange={(e) => setMiedo(Number(e.target.value))}
                  aria-valuetext={NIVELES_MIEDO[miedo - 1]}
                  style={{ "--relleno": `${(miedo - 1) * 25}%` }}
                />
              </label>
              <ol className="medidor-marcas" aria-hidden="true">
                {NIVELES_MIEDO.map((n) => <li key={n}>{n}</li>)}
              </ol>
            </div>
            {recomendada && (
              <Link className="medidor-sala" to={"/salas/" + recomendada.slug} data-nivel={miedo} aria-live="polite">
                <span className="medidor-foto"><img alt="" src={fotoSala(recomendada)} /></span>
                <span className="medidor-info">
                  <span className="etiqueta-superior">
                    {recomendada.theme} · {recomendada.duration_min} min{recomendada.min_age > 0 && ` · +${recomendada.min_age}`}
                  </span>
                  <span className="medidor-nombre">{recomendada.name}</span>
                  <span className="medidor-lema">{recomendada.tagline}</span>
                  <span className="medidor-ir">Abrir esta puerta →</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="pila" style={{ gap: 8 }}><span className="etiqueta-superior">Cómo funciona</span><h2>Seis pasos para escapar</h2></div>
          <ol className="recorrido">
            {PASOS.map(([icono, num, titulo, texto]) => (
              <li key={num} className={"parada" + (icono === "salida" ? " parada-salida" : "")}>
                <span className="parada-icono"><img src={`${IMG}iconos/${icono}.png`} alt="" /></span>
                <span className="parada-num">{num}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion normas-seccion" aria-labelledby="titulo-normas">
        <div className="contenedor">
          <div className="normas-rejilla">
            <div className="pila" style={{ gap: 12 }}>
              <span className="etiqueta-superior">Antes de entrar</span>
              <h2 id="titulo-normas">Normas de la casa</h2>
              <p className="texto-suave">Las encontraréis clavadas en la puerta de cada sala. Leedlas: alguna os sacará de un apuro.</p>
            </div>
            <div className="aviso-papel">
              <span className="chincheta" aria-hidden="true"></span>
              <h3>AVISO A LOS JUGADORES</h3>
              <ol>
                <li>Llegad 15 minutos antes. La puerta se cierra a la hora en punto.</li>
                <li>Los móviles se quedan en la taquilla. Aquí dentro no hay cobertura (ni la busquéis).</li>
                <li>Nada se fuerza. Si tenéis que romper algo, no es la solución.</li>
                <li>Tenéis tres pistas. La cuarta tiene un precio.</li>
                <li>San Tomás solo para mayores de 18. Lo decimos en serio.</li>
                <li>La salida de emergencia siempre está abierta. Siempre. Aunque no lo parezca.</li>
              </ol>
              <p className="firma">— La dirección</p>
            </div>
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <Link className="regalo" to="/nuevo-ticket?regalo=1">
            <img src={IMG + "salida-grupo.webp"} alt="" loading="lazy" />
            <span className="regalo-texto">
              <span className="etiqueta-superior">Bonos regalo</span>
              <span className="regalo-titulo">Regalad sesenta minutos de miedo</span>
              <span className="texto-suave">Para cualquier sala, válido un año. Pedidlo con un ticket y os lo preparamos.</span>
              <span className="boton boton-primario">Pedir un bono</span>
            </span>
          </Link>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="entrada-grupo">
            <div className="entrada-cuerpo">
              <span className="entrada-sello" aria-hidden="true">Admite: grupos · cumpleaños · empresas</span>
              <h2>¿Grupo grande, cumpleaños o empresa?</h2>
              <p className="texto-suave">Cuéntanos qué buscáis y os preparamos un plan a medida.</p>
            </div>
            <div className="entrada-talon">
              <span className="entrada-codigo" aria-hidden="true">Nº 000013</span>
              <Link className="boton boton-primario" to="/nuevo-ticket">Abrir un ticket</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
