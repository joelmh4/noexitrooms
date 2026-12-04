import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import TarjetaSala from "../components/TarjetaSala";
import Cargando from "../components/Cargando";
import Aviso from "../components/Aviso";
import { apiGet } from "../api/api";
import { IMG, NIVELES, claseFondo } from "../utils/datos";

export default function Salas() {
  const [params] = useSearchParams();
  const [salas, setSalas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Filtros
  const [buscar, setBuscar] = useState("");
  const [temas, setTemas] = useState(params.get("tema") ? [params.get("tema")] : []);
  const [dificultad, setDificultad] = useState("");
  const [jugadores, setJugadores] = useState("");
  const [orden, setOrden] = useState("nombre");

  useEffect(() => {
    document.title = "Salas · NoExitRooms";
    apiGet("/rooms")
      .then(setSalas)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  function cambiarTema(tema) {
    if (temas.includes(tema)) setTemas(temas.filter((t) => t !== tema));
    else setTemas([...temas, tema]);
  }

  function quitarFiltros() {
    setBuscar("");
    setTemas([]);
    setDificultad("");
    setJugadores("");
  }

  const tematicas = [...new Set(salas.map((s) => s.theme))];
  const texto = buscar.trim().toLowerCase();

  const visibles = salas
    .filter((s) => !texto || s.name.toLowerCase().includes(texto) || s.tagline.toLowerCase().includes(texto))
    .filter((s) => temas.length === 0 || temas.includes(s.theme))
    .filter((s) => !dificultad || s.difficulty === Number(dificultad))
    .filter((s) => !jugadores || (jugadores >= s.min_players && jugadores <= s.max_players))
    .sort((a, b) => {
      if (orden === "precio") return a.price_per_person - b.price_per_person;
      if (orden === "dificultad") return a.difficulty - b.difficulty;
      return a.name.localeCompare(b.name, "es");
    });

  return (
    <section className="seccion" id="catalogo">
      <div className="contenedor">
        <div className="pila" style={{ gap: 8 }}>
          <span className="etiqueta-superior">Catálogo</span>
          <h1>Elegid qué puerta abrir</h1>
          <p className="texto-suave">Detrás de cada puerta hay una historia y sesenta minutos (o alguno más). Filtrad por temática, dificultad o número de jugadores.</p>
        </div>
        <div className="foto-banda foto-banda-fina" aria-hidden="true">
          <img src={IMG + "salas-cabecera.webp"} alt="" loading="lazy" width="2400" height="1340" />
        </div>

        <div className="catalogo">
          <form className="filtros tarjeta" role="search" aria-label="Filtrar salas" onSubmit={(e) => e.preventDefault()}>
            <div className="campo">
              <label htmlFor="buscar">Buscar</label>
              <input id="buscar" type="search" placeholder="Nombre de la sala" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
            </div>
            <fieldset>
              <legend>Temática</legend>
              <div className="chips-tema">
                {tematicas.map((t) => (
                  <label key={t} className={"chip-tema " + claseFondo(t)}>
                    <input type="checkbox" checked={temas.includes(t)} onChange={() => cambiarTema(t)} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="campo">
              <label htmlFor="dificultad">Dificultad</label>
              <select id="dificultad" value={dificultad} onChange={(e) => setDificultad(e.target.value)}>
                <option value="">Cualquiera</option>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} · {NIVELES[n]}</option>)}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="jugadores">Somos…</label>
              <select id="jugadores" value={jugadores} onChange={(e) => setJugadores(e.target.value)}>
                <option value="">Cualquier número</option>
                {[2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} personas</option>)}
              </select>
            </div>
            <button className="boton boton-secundario boton-pequeno" type="button" onClick={quitarFiltros}>Quitar filtros</button>
          </form>

          <div className="pila">
            <div className="fila-entre">
              <p className="texto-suave" aria-live="polite">{visibles.length === 1 ? "1 sala" : `${visibles.length} salas`}</p>
              <div className="campo" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <label htmlFor="orden">Ordenar por</label>
                <select id="orden" value={orden} onChange={(e) => setOrden(e.target.value)} style={{ width: "auto" }}>
                  <option value="nombre">Nombre</option>
                  <option value="precio">Precio</option>
                  <option value="dificultad">Dificultad</option>
                </select>
              </div>
            </div>
            {error && <Aviso tipo="error">{error}</Aviso>}
            <div className="rejilla-salas">
              {cargando && <Cargando texto="Cargando salas…" />}
              {visibles.map((s) => <TarjetaSala key={s.id} sala={s} />)}
              {!cargando && !error && visibles.length === 0 && (
                <div className="tarjeta vacio" style={{ gridColumn: "1/-1" }}>
                  Ninguna sala coincide con esos filtros.{" "}
                  <button className="boton-enlace" type="button" onClick={quitarFiltros}>Quitar filtros</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
