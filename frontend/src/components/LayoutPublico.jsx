import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Cabecera from "./Cabecera";
import Pie from "./Pie";

// Plantilla de la web pública (fondo oscuro)
export default function LayoutPublico() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.body.className = "tema-oscuro";
  }, []);

  // Al cambiar de página, volvemos arriba
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Cabecera oscuro />
      <main id="contenido">
        <Outlet />
      </main>
      <Pie conLlamada />
    </>
  );
}
