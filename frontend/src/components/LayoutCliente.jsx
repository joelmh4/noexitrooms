import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { Plus, Ticket, User } from "lucide-react";
import Cabecera from "./Cabecera";
import Pie from "./Pie";
import { useAuth } from "../context/AuthContext";
import { IMG, iniciales } from "../utils/datos";

// Plantilla del área de cliente: menú a la izquierda y la página a la derecha (fondo claro)
export default function LayoutCliente() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.className = "tema-claro";
  }, []);

  function cerrarSesion() {
    logout();
    navigate("/");
  }

  return (
    <>
      <Cabecera />
      <div className="panel-layout">
        <nav className="menu-cuenta" aria-label="Mi cuenta">
          <div className="tarjeta-usuario">
            <span className="avatar">{iniciales(user.name)}</span>
            <span><b>{user.name}</b><small>{user.email}</small></span>
          </div>
          <NavLink to="/mis-tickets"><Ticket />Mis tickets</NavLink>
          <NavLink to="/nuevo-ticket"><Plus />Nuevo ticket</NavLink>
          <NavLink to="/perfil"><User />Mi perfil</NavLink>
          <button className="boton-enlace cerrar-sesion" type="button" onClick={cerrarSesion}>
            <img className="icono-img" src={IMG + "puerta.png"} alt="" />Cerrar sesión
          </button>
        </nav>
        <main id="contenido" className="contenido-panel">
          <Outlet />
        </main>
      </div>
      <Pie />
    </>
  );
}
