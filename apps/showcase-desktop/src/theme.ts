import { choiceStore, type Option } from "./choice-store";
import { frameAttribute, watchFrame } from "./stage/frame";

export type Appearance = "system" | "light" | "dark";
export const APPEARANCES: readonly Option<Appearance>[] = [
  { value: "system", label: "跟随系统" },
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
];

const PREFERS_DARK = "(prefers-color-scheme: dark)";

const store = choiceStore<Appearance>({
  param: "scheme",
  saveAs: "showcase-appearance",
  options: APPEARANCES,
  fallback: "system",
  /** 主题看 html 上有没有 dark，见 @ui/tokens 的 web.css */
  apply(appearance) {
    const dark =
      appearance === "dark" || (appearance === "system" && matchMedia(PREFERS_DARK).matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  },
});

export const useAppearance = () => store.use();
export const setAppearance = store.set;

/** 在渲染前调用一次，免得先闪一下浅色 */
export function startAppearance() {
  store.start();
  matchMedia(PREFERS_DARK).addEventListener("change", store.changed);
  const follow = () => store.force(frameAttribute("data-appearance"));
  follow();
  watchFrame("data-appearance", follow);
}
