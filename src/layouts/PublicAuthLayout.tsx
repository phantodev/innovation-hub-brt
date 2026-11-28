import { useEffect } from "react";
import { Outlet } from "react-router";

import { applyTheme } from "@/theme/apply-theme";
import { PUBLIC_THEME_ID } from "@/theme/constants";

export function PublicAuthLayout() {
  useEffect(() => {
    applyTheme({ presetId: PUBLIC_THEME_ID });
  }, []);

  return <Outlet />;
}
