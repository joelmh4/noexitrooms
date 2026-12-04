// Aviso estilo consola: [OK] [ERROR] [AVISO] [INFO]
const ETIQUETAS = { ok: "OK", error: "ERROR", aviso: "AVISO", info: "INFO" };

export default function Aviso({ tipo, children }) {
  return (
    <div className={"aviso aviso-" + tipo} role={tipo === "error" ? "alert" : "status"}>
      <b>{ETIQUETAS[tipo]}</b>
      <span>{children}</span>
    </div>
  );
}
