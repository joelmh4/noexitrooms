import { Link } from "react-router";
import { Clock, Users } from "lucide-react";
import { Dificultad } from "./Chips";
import { claseFondo, fotoSala, precio } from "../utils/datos";

export default function TarjetaSala({ sala }) {
  return (
    <article className={"tarjeta-sala " + claseFondo(sala.theme)}>
      <div className="imagen">
        <img className="foto-sala" src={fotoSala(sala)} alt="" loading="lazy" />
        <span className="tema-tag">{sala.theme}</span>
      </div>
      <div className="cuerpo">
        <h3>{sala.name}</h3>
        <p className="lema">{sala.tagline}</p>
        <div className="datos-sala">
          <Dificultad nivel={sala.difficulty} />
          <span><Clock /> {sala.duration_min} min</span>
          <span><Users /> {sala.min_players}-{sala.max_players}</span>
          {sala.min_age > 0 && <span>+{sala.min_age}</span>}
        </div>
        <div className="pie-tarjeta">
          <span className="precio">{precio(sala.price_per_person)} <small className="texto-suave">/ persona</small></span>
          <Link className="boton boton-primario boton-pequeno" to={"/salas/" + sala.slug}>Ver sala</Link>
        </div>
      </div>
    </article>
  );
}
