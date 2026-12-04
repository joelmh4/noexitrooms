import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Mail, User } from "lucide-react";
import Acceso from "../components/Acceso";
import Aviso from "../components/Aviso";
import Campo from "../components/Campo";
import CampoClave from "../components/CampoClave";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { EMAIL_VALIDO, IMG, claveValida } from "../utils/datos";

export default function Registro() {
  const { registro } = useAuth();
  const mostrarToast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", repetir: "", condiciones: false });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Crear cuenta · NoExitRooms";
  }, []);

  // Un solo onChange para todos los campos del formulario
  function cambiar(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const nuevos = {};
    if (form.name.trim().length < 2) nuevos.name = "Escribe tu nombre.";
    if (!EMAIL_VALIDO.test(form.email.trim())) nuevos.email = "Escribe un email válido.";
    if (!claveValida(form.password)) nuevos.password = "Mínimo 8 caracteres y al menos un número.";
    if (form.repetir !== form.password) nuevos.repetir = "Las contraseñas no coinciden.";
    setErrores(nuevos);
    if (!form.condiciones) setError("Tienes que aceptar las condiciones de uso.");
    if (Object.keys(nuevos).length > 0 || !form.condiciones) return;

    try {
      const usuario = await registro(form.name, form.email, form.password);
      mostrarToast("ok", `Cuenta creada. ¡Bienvenido/a, ${usuario.name.split(" ")[0]}!`);
      navigate("/mis-tickets");
    } catch (err) {
      if (err.status === 409) setErrores({ email: err.message });
      else setError(err.message);
    }
  };

  return (
    <Acceso etiqueta="Primera visita" titulo="Coge tu llave." texto="Con tu cuenta reservas sala, abres tickets para bonos, grupos o cualquier duda y los sigues desde tu área.">
      <form className="formulario acceso-tarjeta" onSubmit={onSubmit} noValidate>
        <img className="acceso-icono" src={IMG + "logo-cerradura-oscuro.png"} alt="" width="56" height="56" />
        <div className="pila" style={{ gap: 4 }}>
          <h2>Crear cuenta</h2>
          <p className="texto-suave">Tarda menos que abrir un candado.</p>
        </div>
        <div aria-live="polite">{error && <Aviso tipo="error">{error}</Aviso>}</div>
        <Campo id="name" label="Nombre y apellidos" error={errores.name}>
          <div className="campo-icono">
            <User aria-hidden="true" />
            <input id="name" name="name" autoComplete="name" maxLength="100" value={form.name} onChange={cambiar} />
          </div>
        </Campo>
        <Campo id="email" label="Email" error={errores.email}>
          <div className="campo-icono">
            <Mail aria-hidden="true" />
            <input id="email" name="email" type="email" autoComplete="email" maxLength="150" placeholder="tu@email.com" value={form.email} onChange={cambiar} />
          </div>
        </Campo>
        <Campo id="password" label="Contraseña" error={errores.password} ayuda="Mínimo 8 caracteres y al menos un número.">
          <CampoClave id="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Campo>
        <Campo id="repetir" label="Repite la contraseña" error={errores.repetir}>
          <input id="repetir" name="repetir" type="password" autoComplete="new-password" value={form.repetir} onChange={cambiar} />
        </Campo>
        <label className="casilla">
          <input type="checkbox" name="condiciones" checked={form.condiciones} onChange={cambiar} /> Acepto las condiciones de uso y la política de privacidad
        </label>
        <button className="boton boton-primario boton-bloque" type="submit">Crear cuenta</button>
        <p className="texto-suave acceso-cambiar">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </Acceso>
  );
}
