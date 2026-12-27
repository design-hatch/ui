"use client";

import { type ComponentProps, useEffect, useRef } from "react";

/** 几块里只显示一块时，没显示的用浏览器的页内查找也能找到，找到时自动切过去。标签页、手机上的对比表用它 */
export function FoundPanel({
  hidden,
  onFound,
  ...rest
}: ComponentProps<"div"> & { onFound: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const found = useRef(onFound);
  useEffect(() => {
    found.current = onFound;
    // React 只认开和关，写不了 until-found
    if (hidden) panel.current?.setAttribute("hidden", "until-found");
  });
  useEffect(() => {
    const own = panel.current;
    // 里面的折叠面板找到时也会冒泡上来，那时自己已经开着
    const reveal = (event: Event) => event.target === own && found.current();
    own?.addEventListener("beforematch", reveal);
    return () => own?.removeEventListener("beforematch", reveal);
  }, []);
  // inert 会让浏览器查不到，藏起来的内容本来就点不到、停不进去
  return <div {...rest} ref={panel} hidden={hidden} inert={false} />;
}
