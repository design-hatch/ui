"use client";

import { useEffect, useRef, useState } from "react";
import { stopAt } from "@/components/ui/parts/page-jump";

/** 标题离停下的位置还差这么多时，就算读到了 */
const NEAR = 16;

/** 点了以后过这么久页面还没动，说明不用滚 */
const STILL = 150;

/** 跟着滚动，说出正在看页内的哪一节 */
export function useReading(
  /** 每一节标题的 id，按正文里的顺序 */
  ids: readonly string[],
  /** 还不知道时先算哪一节，不写时是第一节 */
  first = ids[0],
) {
  const [id, setId] = useState(first);
  /** 点过一节以后先认这一节：靠近末尾的几节滚不到顶，按位置算会是别的。滚动停下、再滚起来时重新按位置算 */
  const chosen = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const all = ids.join("\n");
  useEffect(() => {
    if (all === "") return;
    const update = () => {
      if (chosen.current) return;
      // 收起来的、没选中的标签页里的，现在看不到
      const sections = all.split("\n").flatMap((own) => {
        const section = document.getElementById(own);
        return section && !section.closest("[hidden]") ? section : [];
      });
      // 用 innerHeight：手机浏览器收起地址栏后，clientHeight 还是收起前的，永远差一截
      const atEnd =
        scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top <= stopAt(section) + NEAR,
      );
      const reading = atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0]);
      if (reading) setId(reading.id);
    };
    const release = () => {
      chosen.current = false;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    const stops = [
      "scrollend",
      "wheel",
      "touchmove",
      "pointerdown",
      "keydown",
      "popstate",
    ] as const;
    for (const name of stops) addEventListener(name, release, { passive: true });
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      for (const name of stops) removeEventListener(name, release);
    };
  }, [all]);

  return {
    id,
    /** 点了一节，先认它 */
    choose: (next: string) => {
      setId(next);
      chosen.current = true;
      // 已经在底部、滚不动时没有 scrollend，不放开的话下一次滚动会漏掉
      const before = scrollY;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        if (scrollY === before) chosen.current = false;
      }, STILL);
    },
  };
}
