import { choiceStore, type Option } from "./choice-store";

export const FOCUS: readonly Option<"0" | "1">[] = [
  { value: "0", label: "有焦点" },
  { value: "1", label: "没有焦点" },
];

/** 假装窗口没有焦点，网址里写 ?inactive=1。不记到本机，刷新就恢复 */
const store = choiceStore<"0" | "1">({ param: "inactive", options: FOCUS, fallback: "0" });

export const useInactive = () => store.use();
export const setInactive = store.set;
export const startInactive = store.start;
