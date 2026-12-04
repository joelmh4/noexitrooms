import { Link, useNavigate } from "react-router";
import { ChipEstado, ChipPrioridad } from "./Chips";
import { codigoTicket, fechaHora } from "../utils/datos";

// Tabla de tickets. "columnas" dice qué columnas se ven y "enlace" a dónde lleva cada fila.
const CABECERAS = {
  codigo: "Código", asunto: "Asunto", cliente: "Cliente", agente: "Agente",
  estado: "Estado", prioridad: "Prioridad", fecha: "Actualizado",
};

export default function TablaTickets({ tickets, enlace, columnas }) {
  const navigate = useNavigate();

  if (tickets.length === 0) {
    return <div className="tabla-envoltorio"><p className="vacio">No hay tickets que coincidan.</p></div>;
  }

  function celda(columna, t) {
    switch (columna) {
      case "codigo":
        return <td key={columna} data-etiqueta="Código" className="codigo-ticket">{codigoTicket(t.id)}</td>;
      case "asunto":
        return (
          <td key={columna} data-etiqueta="Asunto" className="celda-principal">
            <Link to={enlace + t.id}>{t.subject}</Link>
            <div className="subtexto">{t.categoria}</div>
          </td>
        );
      case "cliente":
        return <td key={columna} data-etiqueta="Cliente">{t.cliente.name}</td>;
      case "agente":
        return <td key={columna} data-etiqueta="Agente">{t.agente ? t.agente.name : <span className="subtexto">Sin asignar</span>}</td>;
      case "estado":
        return <td key={columna} data-etiqueta="Estado"><ChipEstado estado={t.status} /></td>;
      case "prioridad":
        return <td key={columna} data-etiqueta="Prioridad"><ChipPrioridad prioridad={t.priority} /></td>;
      default:
        return <td key={columna} data-etiqueta="Actualizado" className="subtexto">{fechaHora(t.updated_at)}</td>;
    }
  }

  return (
    <div className="tabla-envoltorio">
      <table>
        <thead>
          <tr>{columnas.map((c) => <th key={c} scope="col">{CABECERAS[c]}</th>)}</tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t.id} className="clicable" onClick={() => navigate(enlace + t.id)}>
              {columnas.map((c) => celda(c, t))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
