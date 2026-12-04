import { createContext, useContext, useRef, useState } from "react";
import Aviso from "../components/Aviso";

// Aviso flotante abajo de la pantalla ("Ticket creado", "Error"...)
const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const temporizador = useRef(null);

  const mostrarToast = (tipo, texto) => {
    setToast({ tipo, texto });
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setToast(null), 4000);
  };

  return (
    <ToastContext.Provider value={mostrarToast}>
      {children}
      {toast && (
        <div className="toast visible">
          <Aviso tipo={toast.tipo}>{toast.texto}</Aviso>
          <button className="toast-cerrar" type="button" aria-label="Cerrar aviso" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </ToastContext.Provider>
  );
}
