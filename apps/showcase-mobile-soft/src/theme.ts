import { Appearance, useColorScheme } from "react-native";
import { createChoice } from "./choice";
import { MoonIcon, SmartphoneIcon, SunIcon } from "./sample-icons";

export type ThemeChoice = "unspecified" | "light" | "dark";

/** 重启后跟随系统 */
const theme = createChoice<ThemeChoice>("unspecified");

export const useThemeChoice = theme.use;

export function setThemeChoice(next: ThemeChoice) {
  theme.set(next);
  Appearance.setColorScheme(next);
}

export const useDark = () => useColorScheme() === "dark";

/** 三种选法，设置和入口页里写的都是这几个字 */
export const THEMES = [
  { value: "unspecified", label: "跟随系统", icon: SmartphoneIcon },
  { value: "light", label: "浅色", icon: SunIcon },
  { value: "dark", label: "深色", icon: MoonIcon },
] as const satisfies readonly { value: ThemeChoice; label: string; icon: typeof SunIcon }[];
