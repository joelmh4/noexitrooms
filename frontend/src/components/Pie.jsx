import { Link } from "react-router";
import { IMG } from "../utils/datos";

export default function Pie({ conLlamada = false }) {
  const dia = new Date().getDay();
  const cierre = dia >= 1 && dia <= 4 ? "a las 23:00" : "a la 01:00";

  return (
    <footer className="pie">
      {conLlamada && (
        <div className="pie-llamada">
          <div className="contenedor">
            <div className="pila" style={{ gap: 6 }}>
              <span className="pie-piloto"><span className="piloto-pie" aria-hidden="true"></span>Hoy cerramos {cierre}</span>
              <p className="pie-frase">Elegid sala antes de que se apague la luz.</p>
            </div>
            <Link className="boton boton-primario" to="/salas">Ver las salas</Link>
          </div>
        </div>
      )}
      <div className="contenedor pie-columnas">
        <div className="pila pie-marca" style={{ gap: 10 }}>
          <span className="logo"><img src={IMG + "logo-cerradura-oscuro.png"} alt="" width="44" height="44" />NoExit<span>Rooms</span></span>
          <small>Escape rooms en Madrid. Seis salas, una salida.</small>
        </div>
        <div className="pila" style={{ gap: 6 }}>
          <h4>VISÍTANOS</h4>
          <small>Calle del Candado 13, 28012 Madrid</small>
          <small>Metro Tirso de Molina (L1)</small>
          <small>L a J: 16:00 a 23:00</small>
          <small>V a D: 10:00 a 01:00</small>
        </div>
        <div className="pila" style={{ gap: 6 }}>
          <h4>SALAS</h4>
          <Link to="/salas">Catálogo</Link>
          <Link to="/nuevo-ticket?regalo=1">Bonos regalo</Link>
          <Link to="/sobre-nosotros">Sobre nosotros</Link>
        </div>
        <div className="pila" style={{ gap: 6 }}>
          <h4>SOPORTE</h4>
          <Link to="/ayuda">Ayuda</Link>
          <Link to="/contacto">Contacto</Link>
          <Link to="/nuevo-ticket">Abrir ticket</Link>
        </div>
      </div>
      <div className="contenedor pie-final">
        <small>© {new Date().getFullYear()} NoExitRooms · Hecho por Joel, Edu e Iván</small>
        <small className="pie-salida">La salida de emergencia siempre está abierta.</small>
      </div>
    </footer>
  );
}
