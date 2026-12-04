import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import Aviso from "./Aviso";
import Cabecera from "./Cabecera";
import Pie from "./Pie";
import { INICIO_POR_ROL } from "../utils/datos";

// Si no hay sesión, al login. Si el rol no puede entrar, un aviso.
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ volver: location.pathname + location.search }} />;
  }

  if (roles && !roles.includes(user.role)) {
    document.body.className = "tema-oscuro";
    return (
      <>
        <Cabecera oscuro />
        <main id="contenido" className="seccion">
          <div className="contenedor pila">
            <Aviso tipo="error">No tienes acceso a esta página con tu cuenta.</Aviso>
            <Link className="boton boton-primario" to={INICIO_POR_ROL[user.role]}>Ir a mi inicio</Link>
          </div>
        </main>
        <Pie />
      </>
    );
  }

  return children;
}
