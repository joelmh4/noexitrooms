import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

// Input de contraseña con el botón del ojo para verla
export default function CampoClave({ id, value, onChange, autoComplete }) {
  const [ver, setVer] = useState(false);

  return (
    <div className="campo-icono">
      <Lock aria-hidden="true" />
      <input id={id} type={ver ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={onChange} />
      <button className="ver-clave" type="button" aria-pressed={ver} aria-label={ver ? "Ocultar la contraseña" : "Mostrar la contraseña"} onClick={() => setVer(!ver)}>
        {ver ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </button>
    </div>
  );
}
