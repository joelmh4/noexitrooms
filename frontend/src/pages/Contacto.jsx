import { useEffect } from "react";
import { Link } from "react-router";
import { Clock, Mail, MapPin, Navigation } from "lucide-react";
import { IMG } from "../utils/datos";

export default function Contacto() {
  useEffect(() => {
    document.title = "Contacto · NoExitRooms";
  }, []);

  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="pila" style={{ gap: 8 }}><span className="etiqueta-superior">Contacto</span><h1>Ven a vernos (y a quedarte encerrado)</h1></div>
        <figure className="foto-banda">
          <img src={IMG + "contacto.webp"} alt="Mostrador de recepción con un timbre y un reloj de cuenta atrás." loading="lazy" width="1600" height="893" />
          <figcaption>La recepción. Tocad el timbre: el reloj empieza a contar en cuanto entráis.</figcaption>
        </figure>
        <div className="pasos pasos-tres">
          <div className="paso"><MapPin /><h3>Dirección</h3><p>Calle del Candado 13<br />28012 Madrid<br />Metro Tirso de Molina (L1)</p></div>
          <div className="paso"><Clock /><h3>Horario</h3><p>Lunes a jueves: 16:00 a 23:00<br />Viernes a domingo: 10:00 a 01:00</p></div>
          <div className="paso"><Mail /><h3>Escríbenos</h3><p>hola@noexitrooms.example<br />Para reservas, bonos o incidencias, mejor por ticket.</p></div>
        </div>
        <div className="ficha">
          <div className="tarjeta mapa">
            <div className="mapa-lienzo" role="region" aria-label="Mapa: NoExitRooms, junto al metro de Tirso de Molina (Madrid)">
              <iframe
                src="https://www.openstreetmap.org/export/embed.html?bbox=-3.7120%2C40.4085%2C-3.6970%2C40.4160&layer=mapnik&marker=40.4123%2C-3.7045"
                title="Mapa: NoExitRooms, junto al metro de Tirso de Molina (Madrid)"
                loading="lazy"
              ></iframe>
            </div>
            <div className="mapa-pie">
              <a className="boton boton-primario boton-pequeno" href="https://www.openstreetmap.org/directions?to=40.4123%2C-3.7045#map=17/40.4123/-3.7045" target="_blank" rel="noopener"><Navigation />Cómo llegar</a>
              <a className="subtexto" href="https://www.openstreetmap.org/?mlat=40.4123&mlon=-3.7045#map=17/40.4123/-3.7045" target="_blank" rel="noopener">Ver el mapa más grande</a>
            </div>
          </div>
          <div className="tarjeta">
            <h2 style={{ fontSize: "1.4rem" }}>Soporte por tickets</h2>
            <p className="texto-suave">Inicia sesión y abre un ticket. Verás el estado en todo momento y todas las respuestas quedan guardadas en tu área de cliente.</p>
            <Link className="boton boton-primario" to="/nuevo-ticket">Abrir un ticket</Link>
            <Link className="boton boton-secundario" to="/registro">Crear una cuenta</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
