import { useEffect, useRef } from "react";

// Ventana modal (<dialog>) que se abre al montarse
export default function Ventana({ titulo, onCerrar, children, ancho }) {
  const dialogo = useRef(null);

  useEffect(() => {
    dialogo.current.showModal();
  }, []);

  return (
    <dialog ref={dialogo} onClose={onCerrar} aria-label={titulo} style={ancho ? { width: ancho } : undefined}>
      <div className="contenido-dialogo">
        <h2 style={{ fontSize: "1.4rem" }}>{titulo}</h2>
        {children}
      </div>
    </dialog>
  );
}
