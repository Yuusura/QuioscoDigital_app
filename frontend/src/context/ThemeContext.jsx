import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getTheme, saveTheme } from "../services/userData.service.js";

const ThemeContext = createContext(null);

// Carga y sincroniza con el backend la preferencia visual de la cuenta.
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    let active = true;

    getTheme()
      .then(({ theme: savedTheme }) => {
        if (active && (savedTheme === "light" || savedTheme === "dark")) {
          setTheme(savedTheme);
        }
      })
      .catch((error) => {
        if (error.status !== 401) {
          console.error("No se pudo cargar el tema guardado:", error);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#191917" : "#f5f1e7");
  }, [theme]);

  const toggleTheme = useCallback(async () => {
    const previousTheme = theme;
    const nextTheme = previousTheme === "light" ? "dark" : "light";

    setTheme(nextTheme);
    try {
      await saveTheme(nextTheme);
    } catch (error) {
      setTheme(previousTheme);
      if (error.status !== 401) {
        console.error("No se pudo guardar el tema:", error);
      }
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Devuelve el tema compartido o informa si falta su proveedor.
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme debe usarse dentro de ThemeProvider");
  return context;
}
