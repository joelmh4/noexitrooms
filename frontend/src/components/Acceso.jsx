import { useEffect } from "react";
import Logo from "./Logo";
import { IMG } from "../utils/datos";

export default function Acceso({ etiqueta, titulo, texto, children }) {
  useEffect(() => {
    document.body.className = "tema-oscuro";
  }, []);

  return (
    <main id="contenido">
      <div className="acceso">
        <img className="acceso-fondo" src={IMG + "acceso.webp"} alt="" width="1200" height="2150" />
        <div className="acceso-marca">
          <Logo oscuro />
          <div className="acceso-lema">
            <span className="etiqueta-superior">{etiqueta}</span>
            <h1>{titulo}</h1>
            <p>{texto}</p>
          </div>
          <small>Calle del Candado 13, Madrid</small>
        </div>
        <div className="acceso-formulario">{children}</div>
      </div>
    </main>
  );
}
