import { describe, expect, it } from "vite-plus/test";

import type { AuthSession } from "@/types/auth";
import { useDemoProfileStore } from "@/stores/demo-profile-store";

import { buildAdminNav } from "./admin-nav";
import { buildCollaboratorNav } from "./collaborator-nav";
import { filterInteegraAdminNav } from "./filter-inteegra-admin-nav";
import { innovationPaths } from "@/config/innovation-paths";
import { isNavSection } from "./types";

const session: AuthSession = {
  user: { id: "po-1", email: "admin@grupobrt.com.br", name: "Admin" },
};

describe("innovation hub nav", () => {
  it("exposes collaborator workspace menus by default", () => {
    useDemoProfileStore.setState({ profile: "COLLABORATOR" });
    const nav = filterInteegraAdminNav(session);
    expect(nav).toEqual(buildCollaboratorNav());

    const sections = nav.filter(isNavSection).map((s) => s.id);
    expect(sections).toEqual([]);

    const dashboard = nav.find((e) => "id" in e && e.id === "dashboard");
    expect(dashboard).toMatchObject({ path: innovationPaths.collaborator.dashboard });
  });

  it("switches to admin menus when demo profile is ADMIN", () => {
    useDemoProfileStore.setState({ profile: "ADMIN" });
    const nav = filterInteegraAdminNav(session);
    expect(nav).toEqual(buildAdminNav());

    const approvals = nav.find((e) => "id" in e && e.id === "admin-approvals");
    expect(approvals).toMatchObject({ path: innovationPaths.admin.approvals });
  });
});