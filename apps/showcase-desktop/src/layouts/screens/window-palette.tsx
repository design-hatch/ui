import {
  PALETTE_COMMANDS,
  PALETTE_FILES,
  PALETTE_SETTINGS,
  type PaletteSample,
} from "../../samples/editor-palette";
import { AppPalette, type AppPaletteProps, paletteCommand } from "../app-palette";
import { useGo } from "./use-go";

/** 接上示例数据的命令面板，每个窗口里放一个 */
export function WindowPalette(props: Partial<AppPaletteProps>) {
  const go = useGo();
  const wired = (items: readonly PaletteSample[]) =>
    items.map(({ screen, ...item }) => ({ ...item, onSelect: () => go(screen) }));
  return (
    <AppPalette
      files={wired(PALETTE_FILES)}
      commands={wired(PALETTE_COMMANDS)}
      settings={wired(PALETTE_SETTINGS)}
      suggested={["plan", paletteCommand("new"), paletteCommand("settings")]}
      {...props}
    />
  );
}
