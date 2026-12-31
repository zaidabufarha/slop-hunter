import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app";
import { loadEngine } from "./engine/load-engine";

const root = document.querySelector("#root");
if (root === null) throw new Error("index.html has no #root element");

// Start now, so that the checker is usually ready before anything is pasted.
const enginePromise = loadEngine();

createRoot(root).render(
  <StrictMode>
    <App enginePromise={enginePromise} />
  </StrictMode>,
);
