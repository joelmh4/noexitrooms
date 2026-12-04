import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { INICIO_POR_ROL, iniciales } from "../utils/datos";

export default function Cabecera({ oscuro }) {
  const { user } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [desplazada, setDesplazada] = useState(false);
  const { pathname } = useLocation();

  // Al cambiar de página se cierra el menú del móvil
  useEffect(() => {
    setMenuAbierto(false);
  }, [pathname]);

  // Sombra en la cabecera cuando se baja un poco
  useEffect(() => {
    const revisar = () => setDesplazada(window.scrollY > 4);
    window.addEventListener("scroll", revisar);
    return () => window.removeEventListener("scroll", revisar);
  }, []);

  return (
    <>
      <a className="solo-lectores" href="#contenido">Saltar al contenido</a>
      <header className={"cabecera" + (desplazada ? " desplazada" : "")}>
        <div className="contenedor">
          <Logo oscuro={oscuro} />
          <button className="boton-menu" aria-expanded={menuAbierto} aria-controls="menu-principal" onClick={() => setMenuAbierto(!menuAbierto)}>
            <Menu /><span className="solo-lectores">Menú</span>
          </button>
          <nav className={"menu-principal" + (menuAbierto ? " abierto" : "")} id="menu-principal" aria-label="Principal">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/salas">Salas</NavLink>
            <NavLink to="/sobre-nosotros">Sobre nosotros</NavLink>
            <NavLink to="/ayuda">Ayuda</NavLink>
            <NavLink to="/contacto">Contacto</NavLink>
            {!user && <Link className="solo-movil" to="/login">Iniciar sesión</Link>}
          </nav>
          <div className="cabecera-acciones">
            {user ? (
              <Link className="usuario-chip" to={INICIO_POR_ROL[user.role]}>
                <span className="avatar">{iniciales(user.name)}</span>
                <span>{user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <>
                <Link className="boton boton-secundario boton-pequeno" to="/login">Iniciar sesión</Link>
                <Link className="boton boton-primario boton-pequeno" to="/nuevo-ticket">Abrir ticket</Link>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
