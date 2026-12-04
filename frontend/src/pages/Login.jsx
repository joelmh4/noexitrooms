import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Mail } from "lucide-react";
import Acceso from "../components/Acceso";
import Aviso from "../components/Aviso";
import Campo from "../components/Campo";
import CampoClave from "../components/CampoClave";
import { useAuth } from "../context/AuthContext";
import { EMAIL_VALIDO, IMG, INICIO_POR_ROL } from "../utils/datos";

const CUENTAS = [
  ["Admin", "admin@noexitrooms.test"],
  ["Agente", "abalos@noexitrooms.test"],
  ["Cliente", "pedro@ejemplo.test"],
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const volver = location.state?.volver;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    document.title = "Iniciar sesión · NoExitRooms";
  }, []);

  function usarCuenta(correo) {
    setEmail(correo);
    setPassword("Demo1234!");
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const nuevos = {};
    if (!EMAIL_VALIDO.test(email.trim())) nuevos.email = "Escribe un email válido.";
    if (!password) nuevos.password = "Escribe tu contraseña.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) return;

    setEnviando(true);
    try {
      const usuario = await login(email, password);
      navigate(volver || INICIO_POR_ROL[usuario.role]);
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <Acceso etiqueta="Zona de jugadores" titulo="La llave ya la tienes." texto="Entra para seguir tus tickets y tus reservas o, si eres del equipo, para atender a los clientes.">
      <form className="formulario acceso-tarjeta" onSubmit={onSubmit} noValidate>
        <img className="acceso-icono" src={IMG + "logo-cerradura-oscuro.png"} alt="" width="56" height="56" />
        <div className="pila" style={{ gap: 4 }}>
          <h2>Iniciar sesión</h2>
          <p className="texto-suave">Bienvenido de nuevo.</p>
        </div>
        <div aria-live="polite">
          {error && <Aviso tipo="error">{error}</Aviso>}
          {!error && volver && <Aviso tipo="aviso">Inicia sesión para continuar.</Aviso>}
          {!error && !volver && user && <Aviso tipo="info">Ya has iniciado sesión como {user.name}.</Aviso>}
        </div>
        <Campo id="email" label="Email" error={errores.email}>
          <div className="campo-icono">
            <Mail aria-hidden="true" />
            <input id="email" type="email" autoComplete="email" placeholder="tu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </Campo>
        <Campo id="password" label="Contraseña" error={errores.password}>
          <CampoClave id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Campo>
        <button className="boton boton-primario boton-bloque" type="submit" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
        <p className="texto-suave acceso-cambiar">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        <div className="cuentas-prueba">
          <p>Cuentas de prueba</p>
          <div className="fila">
            {CUENTAS.map(([texto, correo]) => (
              <button key={correo} className="boton boton-secundario boton-pequeno" type="button" onClick={() => usarCuenta(correo)}>{texto}</button>
            ))}
          </div>
        </div>
      </form>
    </Acceso>
  );
}
