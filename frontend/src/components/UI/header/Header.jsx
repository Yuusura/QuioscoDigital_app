import { Link } from "react-router";
import Menu from "../menu/Menu";
import ThemeToggle from "../theme/ThemeToggle.jsx";
import ProfileMenu from "../profileMenu/ProfileMenu.jsx";
import "./header.scss";

// Presenta la cabecera, el menú y los controles principales.
export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__topline">
          <p className="site-header__edition">Actualidad · Edición digital</p>
          <span className="site-header__theme">
            <ThemeToggle />
          </span>
          <span className="site-header__profile">
            <ProfileMenu />
          </span>
        </div>
        <Link className="site-header__brand" to="/">
          El Quiosco Digital
        </Link>
        <p className="site-header__tagline">
          La prensa española en un solo lugar
        </p>
        <Menu />
      </div>
    </header>
  );
}
