import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./app/App.tsx";
import "./i18n";
import { initSentry } from "./lib/sentry";
import "./style.css";
import { applyTheme } from "./theme/apply-theme";
import { PUBLIC_THEME_ID } from "./theme/constants";

initSentry();
applyTheme({ presetId: PUBLIC_THEME_ID });

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
