import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Deck } from "./deck";
import { pitch } from "./pitch";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Deck slides={pitch} />
  </StrictMode>,
);
