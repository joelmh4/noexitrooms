import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Plus } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import TablaTickets from "../components/TablaTickets";
import { apiGet } from "../api/api";
import { ESTADOS, PRIORIDADES, codigoTicket } from "../utils/datos";

// Lista de clientes o agentes sin repetir, ordenada por nombre
function sinRepetir(personas) {
  const mapa = {};
  personas.forEach((p) => (mapa[p.id] = p));
  return Object.values(mapa).sort((a, b) => a.name.localeCompare(b.name, "es"));
}

const VACIOS = { buscar: "", cliente: "", agente: "", estado: "", prioridad: "" };

export default function AdminTickets() {
  const [params] = useSearchParams();
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState({ ...VACIOS, estado: params.get("estado") || "" });

  useEffect(() => {
    document.title = "Tickets · NoExitRooms";
    apiGet("/tickets").then(setTickets).catch((err) => setError(err.message));
  }, []);

  function cambiar(e) {
    setFiltro({ ...filtro, [e.target.name]: e.target.value });
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!tickets) return <Cargando texto="Cargando tickets…" />;

  const clientes = sinRepetir(tickets.map((t) => t.cliente));
  const agentes = sinRepetir(tickets.filter((t) => t.agente).map((t) => t.agente));
  const texto = filtro.buscar.trim().toLowerCase();

  const visibles = tickets.filter((t) => {
    if (texto && !t.subject.toLowerCase().includes(texto) && !codigoTicket(t.id).toLowerCase().includes(texto)) return false;
    if (filtro.cliente && t.customer_id !== Number(filtro.cliente)) return false;
    if (filtro.agente === "ninguno" && t.agent_id !== null) return false;
    if (filtro.agente && filtro.agente !== "ninguno" && t.agent_id !== Number(filtro.agente)) return false;
    if (filtro.estado && t.status !== filtro.estado) return false;
    if (filtro.prioridad && t.priority !== filtro.prioridad) return false;
    return true;
  });

  return (
    <>
      <div className="cabecera-pagina">
        <h1 style={{ fontSize: "2rem" }}>Todos los tickets</h1>
        <div className="fila">
          <span className="texto-suave" aria-live="polite">{visibles.length} de {tickets.length} tickets</span>
          <Link className="boton boton-primario boton-pequeno" to="/admin/nuevo-ticket"><Plus aria-hidden="true" /> Nuevo ticket</Link>
        </div>
      </div>
      <form className="fila" role="search" aria-label="Filtrar tickets" onSubmit={(e) => e.preventDefault()}>
        <div className="campo" style={{ flex: 1, minWidth: 200 }}>
          <label className="solo-lectores" htmlFor="buscar">Buscar</label>
          <input id="buscar" name="buscar" type="search" placeholder="Asunto o código NXR-0000" value={filtro.buscar} onChange={cambiar} />
        </div>
        <div className="campo" style={{ minWidth: 180 }}>
          <label className="solo-lectores" htmlFor="cliente">Cliente</label>
          <select id="cliente" name="cliente" value={filtro.cliente} onChange={cambiar}>
            <option value="">Todos los clientes</option>
            {clientes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="campo" style={{ minWidth: 180 }}>
          <label className="solo-lectores" htmlFor="agente">Agente</label>
          <select id="agente" name="agente" value={filtro.agente} onChange={cambiar}>
            <option value="">Todos los agentes</option>
            <option value="ninguno">Sin asignar</option>
            {agentes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div className="campo" style={{ minWidth: 180 }}>
          <label className="solo-lectores" htmlFor="estado">Estado</label>
          <select id="estado" name="estado" value={filtro.estado} onChange={cambiar}>
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </div>
        <div className="campo" style={{ minWidth: 180 }}>
          <label className="solo-lectores" htmlFor="prioridad">Prioridad</label>
          <select id="prioridad" name="prioridad" value={filtro.prioridad} onChange={cambiar}>
            <option value="">Todas las prioridades</option>
            {Object.entries(PRIORIDADES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </div>
        <button className="boton boton-secundario boton-pequeno" type="button" onClick={() => setFiltro(VACIOS)}>Limpiar</button>
      </form>
      <TablaTickets tickets={visibles} enlace="/soporte/" columnas={["codigo", "asunto", "cliente", "agente", "estado", "prioridad", "fecha"]} />
    </>
  );
}
