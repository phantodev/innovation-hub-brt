import { useEffect, useState } from "react";

import { Outlet } from "react-router";

import { AppHeader } from "@/components/ui/AppHeader";
import { AppSidebar } from "@/components/ui/AppSidebar";
import { useInnovationNav } from "@/config/navigation/filter-inteegra-admin-nav";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { applyTheme } from "@/theme/apply-theme";
import { PUBLIC_THEME_ID } from "@/theme/constants";

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session } = useAuth();
  const navItems = useInnovationNav(session);

  useEffect(() => {
    applyTheme({ presetId: PUBLIC_THEME_ID });
  }, []);

  return (
    <div className="brt-backoffice flex h-screen overflow-hidden bg-background text-foreground antialiased">
      <div className="hidden shrink-0 md:flex">
        <AppSidebar items={navItems} mode="desktop" />
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Fechar menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 h-full w-[260px] shadow-xl">
            <AppSidebar
              items={navItems}
              mode="mobile"
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <div className="relative flex min-w-0 flex-1 flex-col overflow-clip">
        <AppHeader
          onMenuToggle={() => setMobileOpen((open) => !open)}
        />

        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-6 pb-24 md:px-8 md:pt-8 md:pb-28 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
