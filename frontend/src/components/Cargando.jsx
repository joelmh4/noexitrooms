import { IMG } from "../utils/datos";

export default function Cargando({ texto = "Cargando…" }) {
  return (
    <p className="cargando" role="status">
      <img src={IMG + "reloj-arena-oscuro.png"} alt="" />
      {texto}
    </p>
  );
}
