import { createRoot } from 'react-dom/client'
import { RouterProvider } from "react-router/dom";
import { router } from "./routes/router.js";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import "./styles/global.scss";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("No se pudo registrar el modo instalable:", error);
    });
  });
}

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <RouterProvider router={router} />
  </ThemeProvider>
)
