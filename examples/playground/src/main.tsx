import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@bsommers/framekit/styles.css";
import { App } from "./App";
import "../../../docs/assets/css/skins.generated.css";
import "./playground.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
