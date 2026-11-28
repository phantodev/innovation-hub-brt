import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import ptAuth from "./locales/pt/auth.json";
import ptHome from "./locales/pt/home.json";
import ptModules from "./locales/pt/modules.json";
import ptCommon from "./locales/pt/common.json";
import ptLayout from "./locales/pt/layout.json";
import ptInnovationHub from "./locales/pt/innovation-hub.json";
import esAuth from "./locales/es/auth.json";
import esHome from "./locales/es/home.json";
import esModules from "./locales/es/modules.json";
import esCommon from "./locales/es/common.json";
import esLayout from "./locales/es/layout.json";
import esInnovationHub from "./locales/es/innovation-hub.json";

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      pt: {
        auth: ptAuth,
        home: ptHome,
        modules: ptModules,
        common: ptCommon,
        layout: ptLayout,
        innovationHub: ptInnovationHub,
      },
      es: {
        auth: esAuth,
        home: esHome,
        modules: esModules,
        common: esCommon,
        layout: esLayout,
        innovationHub: esInnovationHub,
      },
    },
    fallbackLng: "pt",
    supportedLngs: ["pt", "es"],
    ns: ["auth", "home", "modules", "common", "layout", "innovationHub"],
    defaultNS: "common",
    interpolation: { escapeValue: false },
    detection: {
      order: ["navigator"],
      caches: [],
    },
  });

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});

document.documentElement.lang = i18n.language;

export default i18n;