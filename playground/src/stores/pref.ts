import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AccentId, ThemeMode } from "@/lib/rockoon-ui/theme";
import type { BackgroundId } from "@/components/backgrounds/AppBackground";

interface Pref {
  theme: ThemeMode;
  accent: AccentId;
  background: BackgroundId;
  sidebarCollapsed: boolean;
  route: string;
  centerWindow: boolean;
  blur: number;
  nickname: string;
}

const defaults: Pref = {
  theme: "auto",
  accent: "blue",
  background: "aurora",
  sidebarCollapsed: false,
  route: "/home",
  centerWindow: false,
  blur: 8,
  nickname: ""
};

/**
 * 偏好：zustand + persist（localStorage）。
 * merge 时按默认值兜底，手改 / 老版本 localStorage 里的无效值不会把界面弄坏。
 */
export const usePref = create<Pref>()(
  persist(() => defaults, {
    name: "playground-pref",
    merge: (persisted, current) => {
      const p = { ...current, ...(persisted as Partial<Pref>) };
      if (!["auto", "light", "dark"].includes(p.theme)) p.theme = defaults.theme;
      return p;
    }
  })
);

export const setPref = (patch: Partial<Pref>) => usePref.setState(patch);
