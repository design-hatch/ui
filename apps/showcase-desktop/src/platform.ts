import type { Platform } from "@/components/ui/platform";
import { choiceStore, type Option } from "./choice-store";
import { frameAttribute, watchFrame } from "./stage/frame";

export type { Platform };
export const PLATFORMS: readonly Option<Platform>[] = [
  { value: "mac", label: "macOS" },
  { value: "windows", label: "Windows" },
];

/** 设计稿大多数画的是 macOS，没选过时用它 */
const store = choiceStore<Platform>({
  param: "platform",
  saveAs: "showcase-platform",
  options: PLATFORMS,
  fallback: "mac",
});

/** 展示应用现在按哪个平台看。own 是这一屏画板上画的平台。组件和页面里不用这个，用 usePlatform */
export const useChosenPlatform = store.use;
export const setPlatform = store.set;

/** 在渲染前调用一次 */
export function startPlatform() {
  store.start();
  const follow = () => store.force(frameAttribute("data-platform"));
  follow();
  watchFrame("data-platform", follow);
}
