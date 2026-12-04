# NoExitRooms · Frontend (React + Vite)

Web de NoExitRooms hecha con **React** y **Vite**, como en clase. Todos los datos los pide a la API del backend con `fetch` y el token JWT.

## Arrancar en local

Hace falta Node 20 o posterior (en clase usamos Node 24).

```bash
cd frontend
npm install
npm run dev      # abre http://localhost:5173
```

Con `npm run dev` la web usa la API local (`http://localhost:3000/api`), así que arranca antes el backend.
Para usar otra API, copia `.env.example` como `.env` y cambia `VITE_API_URL`.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite (se recarga al guardar) |
| `npm run build` | Genera la web en `dist/` (la que se publica en GitHub Pages) |
| `npm run preview` | Sirve `dist/` para comprobarla: http://localhost:4173/noexitrooms/ |

## Carpetas

```text
frontend/
├── index.html            Página con el <div id="root">
├── vite.config.js        Plugin de React y base /noexitrooms/ para GitHub Pages
├── public/img/           Imágenes, logos y fotos de las salas
└── src/
    ├── main.jsx          Punto de entrada: BrowserRouter, AuthProvider y ToastProvider
    ├── App.jsx           Todas las rutas de la web
    ├── api/api.js        fetch a la API (apiGet, apiPost, apiPut, apiPatch, apiDelete) con el token
    ├── context/          AuthContext (usuario y sesión) y ToastContext (avisos flotantes)
    ├── components/       Cabecera, pie, plantillas, ProtectedRoute, tablas, chips...
    ├── pages/            Una página por archivo (Inicio, Salas, Login, Admin...)
    ├── utils/datos.js    Textos (estados, prioridades, roles) y funciones de formato
    └── css/              Estilos de la web (los mismos que antes)
```

## Rutas

| Ruta | Página | Quién entra |
| --- | --- | --- |
| `/` | Inicio | Todos |
| `/salas` y `/salas/:slug` | Catálogo y ficha de sala (con reserva) | Todos |
| `/sobre-nosotros`, `/ayuda`, `/contacto` | Páginas informativas | Todos |
| `/login`, `/registro` | Acceso | Todos |
| `/mis-tickets`, `/mis-tickets/:id`, `/nuevo-ticket`, `/perfil` | Área del cliente | Cliente |
| `/soporte` | Tickets asignados | Agente |
| `/soporte/:id` | Gestión de un ticket | Agente y admin |
| `/admin`, `/admin/tickets`, `/admin/salas`, `/admin/reservas`, `/admin/usuarios`, `/admin/categorias`, `/admin/nuevo-ticket` | Panel de administración | Admin |

`ProtectedRoute` manda al login si no hay sesión y muestra un aviso si el rol no puede entrar. Ocultar una página en la web no da ni quita permisos: la API comprueba el rol en cada petición.

## Usuarios de prueba

Contraseña de todos: `Demo1234!`

| Rol | Email |
| --- | --- |
| Administrador | admin@noexitrooms.test |
| Agente | abalos@noexitrooms.test |
| Cliente | pedro@ejemplo.test |
