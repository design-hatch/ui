"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { Button } from "@ui/web/button";
import { SearchField } from "@ui/web/search-field";

export type SearchFormProps = {
  /** 结果页的地址，搜的词写在 q 里，例如 /search。脚本还没接上时，按回车也能跳过去 */
  action: string;
  /** 不整页刷新地换到结果页。不传就由浏览器跳转 */
  onSearch?: (query: string) => void;
};

/** 帮助中心和站内搜索的搜索框。什么都没填时不提交 */
export function SearchForm({
  action,
  onSearch,
  query = "",
  placeholder,
  example,
}: SearchFormProps & {
  /** 正在看哪个词的结果 */
  query?: string;
  placeholder: string;
  /** 宽一些时接在提示后面的例子，手机上放不下 */
  example?: string;
}) {
  const wide = useWide();
  const box = useRef<HTMLInputElement>(null);
  // 点了别处的链接换了一个词，框里的字跟着换。脚本接上之前打的字要留着，所以框不受控，第一次也不动它
  const shown = useRef(query);
  useLayoutEffect(() => {
    if (shown.current === query) return;
    shown.current = query;
    if (!box.current) return;
    box.current.value = query;
    // 点了“清空搜索”，那个按钮跟着没了，焦点回到搜索框接着搜
    if (query === "" && document.activeElement === document.body) box.current.focus();
  }, [query]);
  return (
    <form
      role="search"
      action={action}
      className="w-full"
      onSubmit={(event) => {
        const wanted = (box.current?.value ?? "").trim();
        if (wanted === "" || onSearch) event.preventDefault();
        if (wanted !== "") onSearch?.(wanted);
      }}
    >
      <SearchField
        ref={box}
        size="xl"
        name="q"
        placeholder={example && wide ? `${placeholder}，${example}` : placeholder}
        defaultValue={query}
        trailing={
          <Button type="submit" size="md">
            搜索
          </Button>
        }
      />
    </form>
  );
}

const WIDE = "(width >= 48rem)";

/** 占位文字没法用断点切换，只能看宽度。服务端不知道多宽，先不写例子，脚本接上以后再补 */
const useWide = () =>
  useSyncExternalStore(
    (changed) => {
      const wide = matchMedia(WIDE);
      wide.addEventListener("change", changed);
      return () => wide.removeEventListener("change", changed);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );
