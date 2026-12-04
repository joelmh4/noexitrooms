import { ESTADOS, fechaHora } from "../utils/datos";

// Mezcla los mensajes y los cambios de estado del ticket, ordenados por fecha
export default function Historial({ ticket, verInternas }) {
  const elementos = [
    ...ticket.mensajes.map((m) => ({ tipo: "mensaje", fecha: m.created_at, dato: m })),
    ...ticket.historial.map((h) => ({ tipo: "evento", fecha: h.changed_at, dato: h })),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.tipo === "evento" ? 1 : -1));

  return (
    <div className="historial">
      {elementos.map(({ tipo, dato }) => {
        if (tipo === "evento") {
          const texto = dato.old_status
            ? `${dato.autor.name} cambió el estado: ${ESTADOS[dato.old_status]} → ${ESTADOS[dato.new_status]}`
            : `${dato.autor.name} abrió el ticket`;
          return <p key={"e" + dato.id} className="evento">{texto} · {fechaHora(dato.changed_at)}</p>;
        }
        if (dato.is_internal && !verInternas) return null;

        const delEquipo = dato.autor.role !== "cliente";
        let clase = "mensaje";
        let rol = "Cliente";
        if (dato.is_internal) { clase = "mensaje interno"; rol = "Nota interna"; }
        else if (delEquipo) { clase = "mensaje del-equipo"; rol = "Equipo NoExitRooms"; }

        return (
          <div key={"m" + dato.id} className={clase}>
            <span className="autor">{dato.autor.name} <small>{rol} · {fechaHora(dato.created_at)}</small></span>
            <p style={{ whiteSpace: "pre-line" }}>{dato.body}</p>
          </div>
        );
      })}
    </div>
  );
}
