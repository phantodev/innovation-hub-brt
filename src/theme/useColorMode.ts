import { useCallback, useSyncExternalStore } from "react";

import {
  readColorModeFromDocument,
  setColorMode,
  type ColorMode,
} from "./color-mode";

function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): ColorMode {
  return readColorModeFromDocument();
}

export function useColorMode() {
  const mode = useSyncExternalStore(subscribe, getSnapshot, () => "dark" as ColorMode);
  const isLight = mode === "light";

  const setLight = useCallback((nextLight: boolean) => {
    setColorMode(nextLight ? "light" : "dark");
  }, []);

  const toggle = useCallback(() => {
    setColorMode(isLight ? "dark" : "light");
  }, [isLight]);

  return { mode, isLight, setLight, toggle };
}