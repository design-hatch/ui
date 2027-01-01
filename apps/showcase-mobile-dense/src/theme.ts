import { Appearance, useColorScheme } from "react-native";

export const useDark = () => useColorScheme() === "dark";

/** 只记到退出应用为止，重启后跟随系统 */
export const setDark = (dark: boolean) => Appearance.setColorScheme(dark ? "dark" : "light");
