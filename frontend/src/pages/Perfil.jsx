import { useEffect, useState } from "react";
import Aviso from "../components/Aviso";
import Campo from "../components/Campo";
import { useAuth } from "../context/AuthContext";
import { apiPut } from "../api/api";
import { EMAIL_VALIDO, claveValida, iniciales } from "../utils/datos";

export default function Perfil() {
  const { user, actualizarPerfil } = useAuth();
  const [mensaje, setMensaje] = useState(null);

  const [datos, setDatos] = useState({ name: user.name, email: user.email });
  const [erroresDatos, setErroresDatos] = useState({});
  const [claves, setClaves] = useState({ actual: "", nueva: "", repetir: "" });
  const [erroresClave, setErroresClave] = useState({});

  useEffect(() => {
    document.title = "Mi perfil · NoExitRooms";
  }, []);

  async function guardarDatos(e) {
    e.preventDefault();
    const nuevos = {};
    if (datos.name.trim().length < 2) nuevos.name = "Escribe tu nombre.";
    if (!EMAIL_VALIDO.test(datos.email.trim())) nuevos.email = "Escribe un email válido.";
    setErroresDatos(nuevos);
    if (Object.keys(nuevos).length > 0) return;
    try {
      await actualizarPerfil(datos.name, datos.email);
      setMensaje({ tipo: "ok", texto: "Datos guardados." });
    } catch (err) {
      setErroresDatos({ email: err.message });
    }
  }

  async function cambiarClave(e) {
    e.preventDefault();
    const nuevos = {};
    if (!claves.actual) nuevos.actual = "Escribe tu contraseña actual.";
    if (!claveValida(claves.nueva)) nuevos.nueva = "Mínimo 8 caracteres y al menos un número.";
    if (claves.repetir !== claves.nueva) nuevos.repetir = "Las contraseñas no coinciden.";
    setErroresClave(nuevos);
    if (Object.keys(nuevos).length > 0) return;
    try {
      await apiPut("/users/me/password", { actual: claves.actual, nueva: claves.nueva });
      setClaves({ actual: "", nueva: "", repetir: "" });
      setMensaje({ tipo: "ok", texto: "Contraseña cambiada." });
    } catch (err) {
      setErroresClave({ actual: err.message });
    }
  }

  return (
    <>
      <div className="cabecera-pagina">
        <div className="fila">
          <span className="avatar" style={{ width: 56, height: 56, fontSize: "1.2rem" }}>{iniciales(user.name)}</span>
          <h1 style={{ fontSize: "2rem" }}>Mi perfil</h1>
        </div>
      </div>
      {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      <div className="ficha" style={{ gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
        <form className="tarjeta formulario" onSubmit={guardarDatos} noValidate>
          <h2 className="tarjeta-titulo">Datos personales</h2>
          <Campo id="name" label="Nombre y apellidos" error={erroresDatos.name}>
            <input id="name" autoComplete="name" maxLength="100" value={datos.name} onChange={(e) => setDatos({ ...datos, name: e.target.value })} />
          </Campo>
          <Campo id="email" label="Email" error={erroresDatos.email}>
            <input id="email" type="email" autoComplete="email" maxLength="150" value={datos.email} onChange={(e) => setDatos({ ...datos, email: e.target.value })} />
          </Campo>
          <div className="fila" style={{ justifyContent: "flex-end" }}><button className="boton boton-primario" type="submit">Guardar cambios</button></div>
        </form>
        <form className="tarjeta formulario" onSubmit={cambiarClave} noValidate>
          <h2 className="tarjeta-titulo">Cambiar contraseña</h2>
          <Campo id="actual" label="Contraseña actual" error={erroresClave.actual}>
            <input id="actual" type="password" autoComplete="current-password" value={claves.actual} onChange={(e) => setClaves({ ...claves, actual: e.target.value })} />
          </Campo>
          <Campo id="nueva" label="Nueva contraseña" error={erroresClave.nueva} ayuda="Mínimo 8 caracteres y al menos un número.">
            <input id="nueva" type="password" autoComplete="new-password" value={claves.nueva} onChange={(e) => setClaves({ ...claves, nueva: e.target.value })} />
          </Campo>
          <Campo id="repetir" label="Repite la nueva contraseña" error={erroresClave.repetir}>
            <input id="repetir" type="password" autoComplete="new-password" value={claves.repetir} onChange={(e) => setClaves({ ...claves, repetir: e.target.value })} />
          </Campo>
          <div className="fila" style={{ justifyContent: "flex-end" }}><button className="boton boton-primario" type="submit">Cambiar contraseña</button></div>
        </form>
      </div>
    </>
  );
}
