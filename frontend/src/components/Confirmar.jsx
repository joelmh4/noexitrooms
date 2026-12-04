import { useEffect, useRef } from "react";

// Ventana para confirmar una acción (borrar, cancelar...)
// Se usa así: {pregunta && <Confirmar {...pregunta} onCerrar={...} />}
export default function Confirmar({ titulo, texto, boton = "Confirmar", peligro = false, onSi, onCerrar }) {
  const dialogo = useRef(null);

  useEffect(() => {
    dialogo.current.showModal();
  }, []);

  return (
    <dialog ref={dialogo} onClose={onCerrar}>
      <div className="contenido-dialogo">
        <h3>{titulo}</h3>
        <p className="texto-suave">{texto}</p>
        <div className="fila" style={{ justifyContent: "flex-end" }}>
          <button className="boton boton-secundario" type="button" onClick={onCerrar}>Cancelar</button>
          <button
            className={"boton " + (peligro ? "boton-peligro" : "boton-primario")}
            type="button"
            onClick={() => { onCerrar(); onSi(); }}
          >
            {boton}
          </button>
        </div>
      </div>
    </dialog>
  );
}
