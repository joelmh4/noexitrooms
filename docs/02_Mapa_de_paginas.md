# Mapa de páginas: NoExitRooms

Páginas de la web, agrupadas por zona, con el archivo HTML de cada una (carpeta `frontend/`).

**Resumen:** 21 páginas en 5 zonas: web pública (7), acceso (2), área del cliente (4), panel de soporte (2) y panel de administración (6).

## 1. Web pública (cualquier visitante)

| # | Página | Archivo | Contenido principal |
| --- | --- | --- | --- |
| 1 | Inicio | `index.html` | Portada con la marca, salas destacadas, cómo funciona (elige sala, reúne a tu grupo, escapa) y llamada a la acción. |
| 2 | Catálogo de salas | `salas.html` | Tarjetas de todas las salas activas, buscador por nombre y filtros por temática, dificultad y número de jugadores. Mensaje de "sin resultados". |
| 3 | Ficha de sala | `sala.html?slug=...` | Imagen, historia, dificultad, duración, jugadores, precio por persona y botón de contacto o reserva. |
| 4 | Sobre nosotros | `sobre-nosotros.html` | Quiénes somos, el local, el equipo y explicación del proyecto (requisito "Sobre el proyecto"). |
| 5 | Ayuda / FAQ | `ayuda.html` | Preguntas frecuentes (edad mínima, cancelaciones, bonos regalo, accesibilidad) y enlace para abrir un ticket. |
| 6 | Contacto | `contacto.html` | Dirección, horario, mapa y acceso al soporte por tickets (pide iniciar sesión). |
| 7 | Página no encontrada | `404.html` | Error 404 temático ("Esta puerta no lleva a ningún sitio") con enlace a inicio. |

Elementos comunes en todas: **menú de navegación** (cambia según el rol) y **pie** con enlaces, redes y aviso legal.

## 2. Acceso

| # | Página | Archivo | Contenido principal |
| --- | --- | --- | --- |
| 8 | Iniciar sesión | `login.html` | Email y contraseña, mensajes de error y enlace a registro. Tras entrar redirige según el rol. |
| 9 | Registro | `registro.html` | Nombre, email, contraseña y confirmación. Siempre crea una cuenta de **cliente**. |

## 3. Área del cliente (rol Cliente)

| # | Página | Archivo | Contenido principal |
| --- | --- | --- | --- |
| 10 | Mi perfil | `perfil.html` | Ver y editar nombre y email; cambiar contraseña. |
| 11 | Mis tickets | `mis-tickets.html` | Listado de sus tickets con código, asunto, estado y fecha; filtro por estado. Debajo, sus reservas, que puede cancelar. |
| 12 | Nuevo ticket | `nuevo-ticket.html` | Formulario: asunto, categoría, prioridad y descripción. |
| 13 | Detalle de ticket | `ticket.html?id=...` | Datos del ticket, historial cronológico de mensajes y cambios de estado, caja para responder, botones de confirmar cierre o pedir reapertura. Solo accesible si el ticket es suyo. |

## 4. Panel de soporte (rol Agente)

| # | Página | Archivo | Contenido principal |
| --- | --- | --- | --- |
| 14 | Mis tickets asignados | `soporte.html` | Tickets asignados al agente con filtros por estado y prioridad. |
| 15 | Gestión de ticket | `soporte-ticket.html?id=...` | Historial, responder al cliente, cambiar estado y prioridad. |

## 5. Panel de administración (rol Admin)

| # | Página | Archivo | Contenido principal |
| --- | --- | --- | --- |
| 16 | Dashboard | `admin.html` | Métricas: total de tickets, abiertos, en curso y resueltos/cerrados; lista de tickets sin asignar. |
| 17 | Todos los tickets | `admin-tickets.html` | Listado completo con filtros por cliente, agente, estado y prioridad. Desde el detalle (`soporte-ticket.html`, la misma vista que la 15) se asigna, reasigna y cierra. |
| 18 | Gestión de salas | `admin-salas.html` | Tabla de salas con crear, editar y desactivar o eliminar (CRUD temático). Incluye el formulario de sala. |
| 19 | Gestión de usuarios | `admin-usuarios.html` | Listado de usuarios, cambio de rol (cliente, agente, admin) y activar o desactivar cuentas. |
| 20 | Categorías de tickets | `admin-categorias.html` | Crear, editar y activar o desactivar categorías. |
| 21 | Reservas | `admin-reservas.html` | Listado de reservas; confirmar o cancelar. |

## Ampliaciones posibles

- **Valoraciones** de salas en la ficha de detalle.
- **Recuperar contraseña** por email.

## Notas

- La documentación Swagger de la API no es una página del frontend: la sirve el backend (por ejemplo, en `/api/docs`).
- Que una ruta no aparezca en el menú no basta: el backend debe rechazar con 401 o 403 cualquier petición sin sesión o con el rol incorrecto, y con 403 o 404 si un cliente pide un ticket que no es suyo.
