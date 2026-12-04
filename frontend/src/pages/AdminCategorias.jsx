import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Aviso from "../components/Aviso";
import Cargando from "../components/Cargando";
import Campo from "../components/Campo";
import Ventana from "../components/Ventana";
import { Pastilla } from "../components/Chips";
import { useToast } from "../context/ToastContext";
import { apiGet, apiPost, apiPut } from "../api/api";

export default function AdminCategorias() {
  const mostrarToast = useToast();
  const [categorias, setCategorias] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  const [nombre, setNombre] = useState("");
  const [errorNombre, setErrorNombre] = useState("");
  const [renombrar, setRenombrar] = useState(null);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [errorRenombrar, setErrorRenombrar] = useState("");

  async function cargar() {
    try {
      setCategorias(await apiGet("/categories?all=1"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    document.title = "Categorías · NoExitRooms";
    cargar();
    apiGet("/tickets").then(setTickets).catch(() => {});
  }, []);

  async function crear(e) {
    e.preventDefault();
    if (nombre.trim().length < 3) {
      setErrorNombre("Mínimo 3 caracteres.");
      return;
    }
    try {
      await apiPost("/categories", { name: nombre });
      setNombre("");
      setErrorNombre("");
      mostrarToast("ok", "Categoría creada.");
      cargar();
    } catch (err) {
      setErrorNombre(err.message);
    }
  }

  async function guardarNombre(e) {
    e.preventDefault();
    if (nuevoNombre.trim().length < 3) {
      setErrorRenombrar("Mínimo 3 caracteres.");
      return;
    }
    try {
      await apiPut("/categories/" + renombrar.id, { name: nuevoNombre.trim() });
      setRenombrar(null);
      mostrarToast("ok", "Categoría renombrada.");
      cargar();
    } catch (err) {
      setErrorRenombrar(err.message);
    }
  }

  async function activar(c) {
    try {
      await apiPut("/categories/" + c.id, { is_active: !c.is_active });
      mostrarToast("ok", c.is_active ? "Categoría desactivada." : "Categoría activada.");
      cargar();
    } catch (err) {
      mostrarToast("error", err.message);
    }
  }

  function abrirRenombrar(c) {
    setRenombrar(c);
    setNuevoNombre(c.name);
    setErrorRenombrar("");
  }

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!categorias) return <Cargando texto="Cargando categorías…" />;

  return (
    <>
      <div className="cabecera-pagina"><h1 style={{ fontSize: "2rem" }}>Categorías de tickets</h1></div>
      <form className="tarjeta fila" onSubmit={crear} noValidate style={{ alignItems: "end" }}>
        <Campo id="nombre" label="Nueva categoría" error={errorNombre} style={{ flex: 1, minWidth: 240 }}>
          <input id="nombre" maxLength="80" placeholder="Por ejemplo: Accesibilidad" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Campo>
        <button className="boton boton-primario" type="submit"><Plus /> Añadir</button>
      </form>

      <div className="pila">
        <div className="tabla-envoltorio">
          <table>
            <thead>
              <tr>
                <th scope="col">Categoría</th><th scope="col">Tickets</th><th scope="col">Estado</th>
                <th scope="col"><span className="solo-lectores">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td data-etiqueta="Categoría" className="celda-principal"><strong>{c.name}</strong></td>
                  <td data-etiqueta="Tickets">{tickets.filter((t) => t.category_id === c.id).length}</td>
                  <td data-etiqueta="Estado"><Pastilla activa={c.is_active}>{c.is_active ? "Activa" : "Inactiva"}</Pastilla></td>
                  <td className="celda-acciones">
                    <div className="acciones">
                      <button className="boton boton-secundario boton-pequeno" onClick={() => abrirRenombrar(c)}>Renombrar</button>
                      <button className="boton boton-secundario boton-pequeno" onClick={() => activar(c)}>{c.is_active ? "Desactivar" : "Activar"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="subtexto">Las categorías no se borran para no dejar tickets antiguos sin categoría: se desactivan y dejan de salir al crear un ticket.</p>
      </div>

      {renombrar && (
        <Ventana titulo="Renombrar categoría" onCerrar={() => setRenombrar(null)}>
          <form className="formulario" onSubmit={guardarNombre} noValidate>
            <Campo id="r-nombre" label="Nombre" error={errorRenombrar}>
              <input id="r-nombre" maxLength="80" value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} />
            </Campo>
            <div className="fila" style={{ justifyContent: "flex-end" }}>
              <button className="boton boton-secundario" type="button" onClick={() => setRenombrar(null)}>Cancelar</button>
              <button className="boton boton-primario" type="submit">Guardar</button>
            </div>
          </form>
        </Ventana>
      )}
    </>
  );
}
