import { useEffect, useState } from "react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import TablaTickets from "../components/TablaTickets";
import { apiGet } from "../api/api";
import { ESTADOS, PRIORIDADES } from "../utils/datos";

// Panel del agente: solo ve los tickets que le ha asignado el admin
export default function Soporte() {
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState("");
  const [estado, setEstado] = useState("");
  const [prioridad, setPrioridad] = useState("");

  useEffect(() => {
    document.title = "Mis tickets · Soporte · NoExitRooms";
    apiGet("/tickets").then(setTickets).catch((err) => setError(err.message));
  }, []);

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!tickets) return <Cargando texto="Cargando tickets…" />;

  const metricas = [
    ["Mis abiertos", tickets.filter((t) => !["resuelto", "cerrado"].includes(t.status)).length, "var(--estado-abierto)"],
    ["Esperando al cliente", tickets.filter((t) => t.status === "pendiente_cliente").length, "var(--estado-pendiente)"],
    ["Prioridad alta", tickets.filter((t) => t.priority === "alta" && t.status !== "cerrado").length, "var(--prioridad-alta)"],
    ["Resueltos", tickets.filter((t) => t.status === "resuelto").length, "var(--estado-resuelto)"],
  ];

  const visibles = tickets.filter((t) => (!estado || t.status === estado) && (!prioridad || t.priority === prioridad));

  return (
    <>
      <div className="cabecera-pagina"><h1 style={{ fontSize: "2rem" }}>Mis tickets</h1></div>
      <div className="metricas">
        {metricas.map(([texto, n, color]) => (
          <div key={texto} className="metrica" style={{ "--punto": color }}><span>{texto}</span><b>{n}</b></div>
        ))}
      </div>
      <div className="fila-entre">
        <p className="subtexto">Los tickets que te ha asignado el administrador.</p>
        <div className="fila">
          <div className="campo" style={{ minWidth: 180 }}>
            <label className="solo-lectores" htmlFor="estado">Estado</label>
            <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos los estados</option>
              {Object.entries(ESTADOS).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          </div>
          <div className="campo" style={{ minWidth: 180 }}>
            <label className="solo-lectores" htmlFor="prioridad">Prioridad</label>
            <select id="prioridad" value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
              <option value="">Todas las prioridades</option>
              {Object.entries(PRIORIDADES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          </div>
        </div>
      </div>
      <TablaTickets tickets={visibles} enlace="/soporte/" columnas={["codigo", "asunto", "cliente", "estado", "prioridad", "fecha"]} />
    </>
  );
}
