import { Appearance, useColorScheme } from "react-native";
import { createChoice } from "./choice";

export type ThemeChoice = "unspecified" | "light" | "dark";

/** 重启后跟随系统 */
const theme = createChoice<ThemeChoice>("unspecified");

export const useThemeChoice = theme.use;

export function setThemeChoice(next: ThemeChoice) {
  theme.set(next);
  Appearance.setColorScheme(next);
}

export const useDark = () => useColorScheme() === "dark";
