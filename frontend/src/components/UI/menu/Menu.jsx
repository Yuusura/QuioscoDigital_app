import { NavLink } from "react-router";
import "./menu.scss";

const links = [
  ["/", "Portada"],
  ["/saved", "Leer más tarde"],
  ["/abc", "ABC"],
  ["/el-diario", "El Diario"],
  ["/el-pais", "El País"],
  ["/el-mundo", "El Mundo"],
  ["/la-vanguardia", "La Vanguardia"],
  ["/veinte-minutos", "20 Minutos"],
];

export default function Menu() {
  return (
    <nav className="site-nav" aria-label="Secciones y periódicos">
      {links.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={to === "/saved" ? "site-nav__saved" : undefined}
        >
          {label}
        </NavLink>
      ))}
      <NavLink className="site-nav__logout" to="/logout">
        Salir
      </NavLink>
    </nav>
  );
}
