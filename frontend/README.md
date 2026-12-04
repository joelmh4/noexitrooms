# NoExitRooms · Frontend

Web de NoExitRooms hecha con React y Vite. Los datos los pide a la API del backend.

## Cómo arrancarlo

```bash
cd frontend
npm install
npm run dev
```

Se abre en http://localhost:5173. Antes hay que arrancar el backend (http://localhost:3000).

Para publicarla se usa `npm run build`, que deja la web en la carpeta `dist/`.

## Carpetas

- `src/main.jsx`: arranca React con el router y la sesión.
- `src/App.jsx`: todas las rutas.
- `src/pages/`: una página por archivo.
- `src/components/`: cabecera, pie, menús y piezas que se repiten.
- `src/api/api.js`: funciones para llamar a la API (`apiGet`, `apiPost`, `apiPut`, `apiPatch`, `apiDelete`).
- `src/context/AuthContext.jsx`: el usuario que ha iniciado sesión.
- `src/css/`: estilos.
- `public/img/`: imágenes.

## Usuarios de prueba

Contraseña: `Demo1234!`

- Admin: admin@noexitrooms.test
- Agente: abalos@noexitrooms.test
- Cliente: pedro@ejemplo.test
