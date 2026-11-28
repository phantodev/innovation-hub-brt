import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { DemoProfile } from "@/features/innovation-hub/domain/types";

type DemoProfileState = {
  profile: DemoProfile;
  setProfile: (profile: DemoProfile) => void;
  toggleProfile: () => void;
};

export const useDemoProfileStore = create<DemoProfileState>()(
  persist(
    (set, get) => ({
      profile: "COLLABORATOR",
      setProfile: (profile) => set({ profile }),
      toggleProfile: () =>
        set({ profile: get().profile === "COLLABORATOR" ? "ADMIN" : "COLLABORATOR" }),
    }),
    {
      name: "ih-demo-profile",
      storage: {
        getItem: (name) => {
          const raw = sessionStorage.getItem(name);
          return raw ? JSON.parse(raw) : null;
        },
        setItem: (name, value) => sessionStorage.setItem(name, JSON.stringify(value)),
        removeItem: (name) => sessionStorage.removeItem(name),
      },
    },
  ),
);