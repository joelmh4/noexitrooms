import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Calendar, MessageSquare } from "lucide-react";
import Ambiente from "../components/Ambiente";
import Galeria from "../components/Galeria";
import Reserva from "../components/Reserva";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import { Dificultad } from "../components/Chips";
import NotFound from "./NotFound";
import { apiGet } from "../api/api";
import { NIVELES, claseFondo, fotoSala, precio } from "../utils/datos";

export default function Sala() {
  const { slug } = useParams();
  const [sala, setSala] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSala(null);
    apiGet("/rooms/" + slug)
      .then((datos) => {
        setSala(datos);
        document.title = datos.name + " · NoExitRooms";
      })
      .catch(setError);
  }, [slug]);

  if (error?.status === 404) return <NotFound />;
  if (error) return <section className="seccion"><div className="contenedor"><Aviso tipo="error">{error.message}</Aviso></div></section>;
  if (!sala) return <section className="seccion"><div className="contenedor"><Cargando texto="Cargando sala…" /></div></section>;

  const esParodia = sala.description.includes("caricaturizados");
  const pruebas = (sala.challenges || "").split("\n").map((p) => p.trim()).filter(Boolean);

  return (
    <section className="seccion">
      <div className={"contenedor " + claseFondo(sala.theme)}>
        <nav className="migas" aria-label="Migas de pan"><Link to="/salas">Salas</Link> / {sala.name}</nav>
        <div className="ficha-cabecera">
          <img className="foto-sala" src={fotoSala(sala)} alt="" />
          <span className="tema-tag">{sala.theme}</span>
        </div>
        <div className="ficha">
          <div className="ficha-texto">
            <h1>{sala.name}</h1>
            <p className="lema">{sala.tagline}</p>
            <p>{sala.description}</p>
            <Ambiente slug={sala.slug} />
            {pruebas.length > 0 && (
              <>
                <h2 style={{ fontSize: "1.3rem", marginTop: 16 }}>Lo que os espera</h2>
                <ul className="lista-pruebas">
                  {pruebas.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </>
            )}
            <Galeria sala={sala} />
            {esParodia && <Aviso tipo="info">Sala de humor. Los personajes son caricaturas y la historia es ficticia.</Aviso>}
            {sala.min_age >= 18 && <Aviso tipo="aviso">Solo mayores de 18 años. Se pide el DNI en recepción.</Aviso>}
          </div>
          <aside className="tarjeta ficha-datos">
            <p className="tarjeta-titulo">Datos de la sala</p>
            <dl>
              <dt>Temática</dt><dd>{sala.theme}</dd>
              <dt>Dificultad</dt><dd><Dificultad nivel={sala.difficulty} /> {NIVELES[sala.difficulty]}</dd>
              <dt>Duración</dt><dd>{sala.duration_min} min</dd>
              <dt>Jugadores</dt><dd>{sala.min_players} a {sala.max_players}</dd>
              <dt>Edad mínima</dt><dd>{sala.min_age ? sala.min_age + " años" : "Todas las edades"}</dd>
              <dt>Precio</dt><dd className="precio">{precio(sala.price_per_person)} / persona</dd>
            </dl>
            <a className="boton boton-primario boton-bloque" href="#reservar"><Calendar /> Reservar</a>
            <Link className="boton boton-secundario boton-bloque" to={"/nuevo-ticket?sala=" + sala.slug}><MessageSquare /> Preguntar algo</Link>
          </aside>
        </div>
        <Reserva sala={sala} />
      </div>
    </section>
  );
}
