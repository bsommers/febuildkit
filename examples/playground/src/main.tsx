import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "framekit/styles.css";
import { App } from "./App";
import "./playground.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
