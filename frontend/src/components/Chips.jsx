import { ESTADOS, PRIORIDADES, NIVELES } from "../utils/datos";

export function ChipEstado({ estado }) {
  return <span className={"estado estado-" + estado}>{ESTADOS[estado] || estado}</span>;
}

// La prioridad se pinta como las barras de cobertura del móvil
export function ChipPrioridad({ prioridad }) {
  return (
    <span className={"prioridad prioridad-" + prioridad}>
      <span className="barras" aria-hidden="true"><i></i><i></i><i></i></span>
      {PRIORIDADES[prioridad] || prioridad}
    </span>
  );
}

export function Dificultad({ nivel }) {
  return (
    <span className="dificultad" role="img" aria-label={`Dificultad ${nivel} de 5: ${NIVELES[nivel]}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i > nivel ? "off" : undefined}></i>
      ))}
    </span>
  );
}

export function Pastilla({ activa, children }) {
  return <span className={"pastilla " + (activa ? "pastilla-activa" : "pastilla-inactiva")}>{children}</span>;
}
