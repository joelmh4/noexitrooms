// Textos y funciones pequeñas que se usan en varias páginas
export const ESTADOS = {
  abierto: "Abierto",
  en_curso: "En curso",
  pendiente_cliente: "Pendiente del cliente",
  resuelto: "Resuelto",
  cerrado: "Cerrado",
};
export const PRIORIDADES = { baja: "Baja", media: "Media", alta: "Alta" };
export const ROLES = { cliente: "Cliente", agente: "Agente", admin: "Administrador" };
export const TEMATICAS = ["Humor", "Terror", "Espionaje", "Aventura", "Misterio", "Ciencia ficción"];
export const NIVELES = ["", "Iniciación", "Fácil", "Media", "Difícil", "Experto"];
export const INICIO_POR_ROL = { cliente: "/mis-tickets", agente: "/soporte", admin: "/admin" };
export const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Carpeta de las imágenes (public/img)
export const IMG = import.meta.env.BASE_URL + "img/";

export const codigoTicket = (id) => "NXR-" + String(id).padStart(4, "0");

export const iniciales = (nombre) =>
  nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

export const precio = (n) => Number(n).toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " €";

export const fecha = (iso) =>
  new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });

export const fechaHora = (iso) =>
  new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// Fecha de hoy como 2026-12-04
export const fechaIso = (d = new Date()) => d.toLocaleDateString("sv-SE");

// Fecha y hora de ahora como 2026-12-04T17:30
export const ahoraIso = () => new Date().toLocaleString("sv-SE").replace(" ", "T").slice(0, 16);

export const claveValida = (clave) => clave.length >= 8 && /\d/.test(clave);

// "Ciencia ficción" -> "fondo-ciencia-ficcion"
export const claseFondo = (tematica) =>
  "fondo-" + tematica.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

// En la base de datos la foto viene como "img/salas/<slug>/principal.webp"
export function fotoSala(s) {
  const foto = s.image_url || `img/salas/${s.slug}/principal.webp`;
  if (foto.startsWith("http")) return foto;
  return import.meta.env.BASE_URL + foto;
}
