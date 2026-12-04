// Todas las peticiones a la API pasan por aquí.
const API_LOCAL = "http://localhost:3000/api";
const API_PUBLICA = "https://noexitrooms-api.onrender.com/api";

const BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? API_LOCAL : API_PUBLICA);

// La sesión (token + usuario) se guarda en localStorage
const CLAVE_SESION = "nxr-sesion";

export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  if (sesion) localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  else localStorage.removeItem(CLAVE_SESION);
}

// Función general: hace el fetch, añade el token y devuelve el JSON
async function pedir(ruta, metodo = "GET", cuerpo) {
  const cabeceras = { "Content-Type": "application/json" };
  const sesion = leerSesion();
  if (sesion?.token) cabeceras.Authorization = "Bearer " + sesion.token;

  let res;
  try {
    res = await fetch(BASE + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new Error("No se puede conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.");
  }

  const texto = await res.text();
  const datos = texto ? JSON.parse(texto) : null;
  if (res.ok) return datos;

  // Si el token ha caducado, cerramos la sesión
  if (res.status === 401 && sesion) guardarSesion(null);

  const campos = datos?.error?.campos;
  let mensaje = datos?.error?.mensaje || "Algo ha fallado en el servidor. Inténtalo de nuevo.";
  if (campos) mensaje = Object.values(campos)[0];
  if (res.status === 429) mensaje = "Demasiados intentos. Espera unos minutos.";

  const error = new Error(mensaje);
  error.status = res.status;
  throw error;
}

export const apiGet = (ruta) => pedir(ruta);
export const apiPost = (ruta, cuerpo) => pedir(ruta, "POST", cuerpo);
export const apiPut = (ruta, cuerpo) => pedir(ruta, "PUT", cuerpo);
export const apiPatch = (ruta, cuerpo) => pedir(ruta, "PATCH", cuerpo);
export const apiDelete = (ruta) => pedir(ruta, "DELETE");
