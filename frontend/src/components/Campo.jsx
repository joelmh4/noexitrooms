// Etiqueta + input + texto de ayuda o de error
export default function Campo({ id, label, error, ayuda, children, style }) {
  return (
    <div className={"campo" + (error ? " con-error" : "")} style={style}>
      <label htmlFor={id}>{label}</label>
      {children}
      {(error || ayuda) && <span className="ayuda">{error || ayuda}</span>}
    </div>
  );
}
