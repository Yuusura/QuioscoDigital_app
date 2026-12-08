import { createRoot } from 'react-dom/client'
import { RouterProvider } from "react-router/dom";
import { router } from "./routes/router.js";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import "./styles/global.scss";

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <RouterProvider router={router} />
  </ThemeProvider>
)
