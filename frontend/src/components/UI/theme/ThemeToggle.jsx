import { useTheme } from "../../../context/ThemeContext.jsx";
import "./themeToggle.scss";

// Presenta el control para cambiar el tema de la cuenta.
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "light" ? "noche" : "día";

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={`Activar modo ${nextTheme}`}
      title={`Activar modo ${nextTheme}`}
    >
      <span aria-hidden="true">{theme === "light" ? "☾" : "☼"}</span>
    </button>
  );
}
