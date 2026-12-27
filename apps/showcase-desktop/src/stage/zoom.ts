import { choiceStore, type Option } from "../choice-store";

export type Zoom = "fit" | "actual";
export const ZOOMS: readonly Option<Zoom>[] = [
  { value: "fit", label: "缩到放得下" },
  { value: "actual", label: "实际大小" },
];

/** 窗口比浏览器大时怎么看 */
const store = choiceStore<Zoom>({
  param: "zoom",
  saveAs: "showcase-zoom",
  options: ZOOMS,
  fallback: "fit",
});

export const useZoom = () => store.use();
export const setZoom = store.set;
export const startZoom = store.start;
