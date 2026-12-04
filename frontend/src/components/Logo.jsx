import { Link } from "react-router";
import { IMG } from "../utils/datos";

export default function Logo({ oscuro }) {
  return (
    <Link className="logo" to="/">
      <img src={IMG + (oscuro ? "logo-candado-oscuro.png" : "logo-candado.png")} alt="" width="36" height="36" />
      NoExit<span>Rooms</span>
    </Link>
  );
}
