import { IMG } from "../utils/datos";

export default function Galeria({ sala }) {
  const fotos = [1, 2, 3];

  return (
    <div className="galeria-sala">
      {fotos.map((n) => (
        <a key={n} className="galeria-foto" href={`${IMG}salas/${sala.slug}/galeria-${n}.webp`} target="_blank" rel="noopener">
          <img src={`${IMG}salas/${sala.slug}/galeria-${n}.webp`} alt={`${sala.name}: foto ${n} de la sala`} loading="lazy" />
        </a>
      ))}
    </div>
  );
}
