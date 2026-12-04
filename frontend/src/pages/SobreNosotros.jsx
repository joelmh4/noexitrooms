import { useEffect } from "react";
import { Accessibility, MapPin, Puzzle } from "lucide-react";
import { IMG } from "../utils/datos";

const EQUIPO = [
  { foto: "joel", nombre: "Joel", altura: "62%", numero: "2026-0001", texto: "Diseño de la interfaz y frontend.",
    cargos: ["Esconder números en la oscuridad de la portada.", "Pedir «hazlo todo» a las diez y media de la noche."] },
  { foto: "edu", nombre: "Edu", altura: "58%", numero: "2026-0002", texto: "Backend y API. Capitán honorífico de su propio camarote.",
    cargos: ["Vaciar la despensa del barco.", "Negar haber visto las galletas."] },
  { foto: "ivan", nombre: "Iván", altura: "64%", numero: "2026-0003", texto: "Base de datos y despliegue.",
    cargos: ["Encerrar los datos en MongoDB y perder la llave.", "Normalizar hasta la lista de la compra."] },
];

export default function SobreNosotros() {
  useEffect(() => {
    document.title = "Sobre nosotros · NoExitRooms";
  }, []);

  return (
    <>
      <section className="seccion">
        <div className="contenedor">
          <div className="sobre-cabecera">
            <div className="pila" style={{ gap: 8, maxWidth: 760 }}>
              <span className="etiqueta-superior">Sobre nosotros</span>
              <h1>Encerramos gente por diversión</h1>
              <p className="texto-suave" style={{ fontSize: "1.15rem" }}>NoExitRooms nace en Madrid con seis salas en las que el humor, el terror y un poco de mala leche conviven con enigmas de verdad. Nada de candados al azar: cada prueba cuenta parte de la historia.</p>
            </div>
            <div className="expediente" aria-hidden="true">
              <span className="expediente-pestana">Caso 2026-NER</span>
              <p className="expediente-titulo">Expediente</p>
              <dl>
                <dt>Local</dt><dd>Antigua imprenta, Madrid</dd>
                <dt>Superficie</dt><dd>400 m²</dd>
                <dt>Salas</dt><dd>6 (insonorizadas)</dd>
                <dt>Sospechosos</dt><dd>3</dd>
                <dt>Salidas</dt><dd>1. Encontradla.</dd>
              </dl>
              <span className="expediente-sello">Clasificado</span>
            </div>
          </div>
          <div className="pasos pasos-tres">
            <div className="paso"><MapPin /><h3>El local</h3><p>Una antigua imprenta de 400 m² en Madrid con seis salas insonorizadas y una zona de espera con juegos de mesa.</p></div>
            <div className="paso"><Puzzle /><h3>Las salas</h3><p>Diseñadas y construidas por nosotros. Cada temporada renovamos al menos una.</p></div>
            <div className="paso"><Accessibility /><h3>Para todos</h3><p>Tres salas accesibles en silla de ruedas y versiones para familias con niños.</p></div>
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="pila" style={{ gap: 8 }}><span className="etiqueta-superior">El equipo</span><h2>Los sospechosos habituales</h2></div>
          <div className="equipo-policial">
            {EQUIPO.map((p) => (
              <article key={p.foto} className="ficha-policial">
                <div className="ficha-policial-foto" style={{ "--altura": p.altura }}>
                  <img src={`${IMG}equipo/${p.foto}.webp`} alt={"Foto de " + p.nombre} loading="lazy" />
                  <div className="ficha-policial-cartel">
                    <span>NOEXIT ROOMS · MADRID</span><b>{p.nombre.toUpperCase()}</b><span>{p.numero} · 28.10.26</span>
                  </div>
                </div>
                <div className="ficha-policial-datos">
                  <h3>{p.nombre}</h3>
                  <p className="texto-suave">{p.texto}</p>
                  <p className="ficha-policial-cargos-titulo">Cargos</p>
                  <ul className="ficha-policial-cargos">
                    {p.cargos.map((c) => <li key={c}>{c}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
