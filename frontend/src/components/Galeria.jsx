import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { IMG } from "../utils/datos";

// Tres fotos de la sala; al pulsar una se abre en grande (visor)
export default function Galeria({ sala }) {
  const [fotos, setFotos] = useState([1, 2, 3].map((n) => `${IMG}salas/${sala.slug}/galeria-${n}.webp`));
  const [actual, setActual] = useState(null);
  const visor = useRef(null);
  const inicioX = useRef(null);

  useEffect(() => {
    if (actual !== null) visor.current.showModal();
  }, [actual]);

  if (fotos.length === 0) return null;

  // Si una foto no existe la quitamos de la lista
  const quitarFoto = (src) => setFotos(fotos.filter((f) => f !== src));
  const mover = (paso) => setActual((actual + paso + fotos.length) % fotos.length);

  function teclas(e) {
    if (e.key === "ArrowLeft") mover(-1);
    if (e.key === "ArrowRight") mover(1);
  }

  // Deslizar con el dedo en el móvil
  function soltar(e) {
    if (inicioX.current === null) return;
    const distancia = e.clientX - inicioX.current;
    if (Math.abs(distancia) > 50) mover(distancia < 0 ? 1 : -1);
    inicioX.current = null;
  }

  return (
    <>
      <div className="galeria-sala">
        {fotos.map((src, i) => (
          <button key={src} type="button" className="galeria-foto" aria-label={`Ver la foto ${i + 1} a pantalla completa`} onClick={() => setActual(i)}>
            <img src={src} alt={`${sala.name}: foto ${i + 1} de la sala`} loading="lazy" onError={() => quitarFoto(src)} />
          </button>
        ))}
      </div>

      {actual !== null && (
        <dialog
          ref={visor}
          className="visor"
          aria-label={"Fotos de " + sala.name}
          onClose={() => setActual(null)}
          onClick={(e) => e.target === visor.current && visor.current.close()}
          onKeyDown={teclas}
          onPointerDown={(e) => (inicioX.current = e.clientX)}
          onPointerUp={soltar}
        >
          <img src={fotos[actual]} alt={`${sala.name}: foto ${actual + 1} de la sala`} />
          <p className="visor-pie">{actual + 1} / {fotos.length}</p>
          <button type="button" className="visor-boton visor-cerrar" aria-label="Cerrar" onClick={() => visor.current.close()}><X /></button>
          <button type="button" className="visor-boton visor-anterior" aria-label="Foto anterior" onClick={() => mover(-1)}><ChevronLeft /></button>
          <button type="button" className="visor-boton visor-siguiente" aria-label="Foto siguiente" onClick={() => mover(1)}><ChevronRight /></button>
        </dialog>
      )}
    </>
  );
}
