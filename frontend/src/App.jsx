import { Route, Routes } from "react-router";
import LayoutPublico from "./components/LayoutPublico";
import LayoutCliente from "./components/LayoutCliente";
import LayoutPanel from "./components/LayoutPanel";
import ProtectedRoute from "./components/ProtectedRoute";

import Inicio from "./pages/Inicio";
import Salas from "./pages/Salas";
import Sala from "./pages/Sala";
import SobreNosotros from "./pages/SobreNosotros";
import Ayuda from "./pages/Ayuda";
import Contacto from "./pages/Contacto";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import MisTickets from "./pages/MisTickets";
import Ticket from "./pages/Ticket";
import NuevoTicket from "./pages/NuevoTicket";
import Perfil from "./pages/Perfil";
import Soporte from "./pages/Soporte";
import GestionTicket from "./pages/GestionTicket";
import Admin from "./pages/Admin";
import AdminTickets from "./pages/AdminTickets";
import AdminSalas from "./pages/AdminSalas";
import AdminSalaForm from "./pages/AdminSalaForm";
import AdminReservas from "./pages/AdminReservas";
import AdminUsuarios from "./pages/AdminUsuarios";
import AdminCategorias from "./pages/AdminCategorias";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      {/* Web pública */}
      <Route element={<LayoutPublico />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/salas" element={<Salas />} />
        <Route path="/salas/:slug" element={<Sala />} />
        <Route path="/sobre-nosotros" element={<SobreNosotros />} />
        <Route path="/ayuda" element={<Ayuda />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Área del cliente */}
      <Route element={<ProtectedRoute roles={["cliente"]}><LayoutCliente /></ProtectedRoute>}>
        <Route path="/mis-tickets" element={<MisTickets />} />
        <Route path="/mis-tickets/:id" element={<Ticket />} />
        <Route path="/nuevo-ticket" element={<NuevoTicket />} />
        <Route path="/perfil" element={<Perfil />} />
      </Route>

      {/* Panel del agente */}
      <Route element={<ProtectedRoute roles={["agente", "admin"]}><LayoutPanel /></ProtectedRoute>}>
        <Route path="/soporte" element={<ProtectedRoute roles={["agente"]}><Soporte /></ProtectedRoute>} />
        <Route path="/soporte/:id" element={<GestionTicket />} />
      </Route>

      {/* Panel del administrador */}
      <Route element={<ProtectedRoute roles={["admin"]}><LayoutPanel /></ProtectedRoute>}>
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/tickets" element={<AdminTickets />} />
        <Route path="/admin/nuevo-ticket" element={<NuevoTicket />} />
        <Route path="/admin/salas" element={<AdminSalas />} />
        <Route path="/admin/salas/nueva" element={<AdminSalaForm />} />
        <Route path="/admin/salas/:id/editar" element={<AdminSalaForm />} />
        <Route path="/admin/reservas" element={<AdminReservas />} />
        <Route path="/admin/usuarios" element={<AdminUsuarios />} />
        <Route path="/admin/categorias" element={<AdminCategorias />} />
      </Route>
    </Routes>
  );
}
