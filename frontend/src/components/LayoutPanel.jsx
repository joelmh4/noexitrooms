import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { CalendarCheck, DoorClosed, Globe, Inbox, LayoutDashboard, Menu, Tags, Ticket, Users, X } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { IMG, ROLES, iniciales } from "../utils/datos";

// Nombre de cada sección para la barra de arriba ("Admin / Salas")
const SECCIONES = {
  "/admin": "Dashboard",
  "/admin/tickets": "Todos los tickets",
  "/admin/salas": "Salas",
  "/admin/salas/nueva": "Nueva sala",
  "/admin/reservas": "Reservas",
  "/admin/usuarios": "Usuarios",
  "/admin/categorias": "Categorías de tickets",
  "/admin/nuevo-ticket": "Nuevo ticket",
  "/soporte": "Mis tickets",
};

// Plantilla de los paneles de agente y administrador ("sala de control")
export default function LayoutPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const esAdmin = user.role === "admin";

  useEffect(() => {
    document.body.className = "tema-claro";
  }, []);

  // Al cambiar de página cerramos el menú del móvil
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  function cerrarSesion() {
    logout();
    navigate("/");
  }

  let seccion = SECCIONES[pathname] || "Ticket";
  if (pathname.endsWith("/editar")) seccion = "Editar sala";

  const enlace = (to, Icono, texto, end = false) => (
    <NavLink to={to} end={end}>
      <Icono /><span>{texto}</span>
    </NavLink>
  );

  return (
    <div className={"panel-admin" + (menuAbierto ? " menu-abierto" : "")}>
      <aside className="menu-lateral" id="menu-lateral" aria-label="Menú del panel">
        <div className="menu-lateral-cabeza">
          <Logo oscuro />
          <button className="boton-icono solo-movil-panel" type="button" onClick={() => setMenuAbierto(false)}>
            <X /><span className="solo-lectores">Cerrar menú</span>
          </button>
        </div>
        <p className="titulo-menu">Sala de control · {esAdmin ? "Administración" : "Soporte"}</p>
        <nav className="pila" style={{ gap: 4 }} aria-label="Panel">
          {esAdmin ? (
            <>
              {enlace("/admin", LayoutDashboard, "Dashboard", true)}
              {enlace("/admin/tickets", Ticket, "Tickets")}
              {enlace("/admin/salas", DoorClosed, "Salas")}
              {enlace("/admin/reservas", CalendarCheck, "Reservas")}
              {enlace("/admin/usuarios", Users, "Usuarios")}
              {enlace("/admin/categorias", Tags, "Categorías")}
            </>
          ) : (
            enlace("/soporte", Inbox, "Mis tickets")
          )}
        </nav>
        <div className="pie-menu">
          <div className="tarjeta-usuario">
            <span className="avatar">{iniciales(user.name)}</span>
            <span><b>{user.name}</b><small>{ROLES[user.role]}</small></span>
          </div>
          <Link className="enlace-menu" to="/"><Globe />Ver la web</Link>
          <button className="enlace-menu cerrar-sesion" type="button" onClick={cerrarSesion}>
            <img className="icono-img" src={IMG + "puerta-oscuro.png"} alt="" />Cerrar sesión
          </button>
        </div>
      </aside>
      <div className="velo-menu" onClick={() => setMenuAbierto(false)}></div>

      <main id="contenido" className="contenido-admin">
        <div className="barra-panel">
          <button className="boton-icono boton-menu-panel" type="button" aria-expanded={menuAbierto} onClick={() => setMenuAbierto(true)}>
            <Menu /><span className="solo-lectores">Menú</span>
          </button>
          <p className="ruta">
            <span>{esAdmin ? "Admin" : "Soporte"}</span><span aria-hidden="true">/</span><b>{seccion}</b>
          </p>
          <p className="estado-sistema"><span className="piloto" aria-hidden="true"></span>Conectado</p>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
