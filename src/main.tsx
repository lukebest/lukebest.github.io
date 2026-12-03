import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";
import "@fontsource/martian-mono/latin-400.css";
import "@fontsource/martian-mono/latin-600.css";
import "@fontsource/tektur/latin-500.css";
import "@fontsource/tektur/latin-700.css";

const root = document.getElementById("root");
if (!root) throw new Error("root missing");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
