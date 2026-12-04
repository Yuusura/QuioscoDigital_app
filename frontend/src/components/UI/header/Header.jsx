import { Link } from "react-router";
import Menu from "../menu/Menu";
import "./header.scss";

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <p className="site-header__edition">Actualidad · Edición digital</p>
        <Link className="site-header__brand" to="/">
          El Quiosco Digital
        </Link>
        <p className="site-header__tagline">
          Las noticias de la prensa española, en un solo lugar
        </p>
        <Menu />
      </div>
    </header>
  );
}
