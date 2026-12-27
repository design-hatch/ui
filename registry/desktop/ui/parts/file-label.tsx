"use client";

import { cx } from "@/components/ui/lib";
import { splitName } from "@/components/ui/parts/file-name";

/** 放不下、被截断时才有的系统提示：几百行里不必每行都包一个文字提示 */
const showWhole = (name: string) => (event: { currentTarget: HTMLElement }) => {
  const stem = event.currentTarget.firstElementChild;
  event.currentTarget.title = stem && stem.scrollWidth > stem.clientWidth ? name : "";
};

/** 文件名：一行放不下时截断前半段，后缀一直看得到。鼠标停上去写全名 */
export function FileLabel({
  name,
  folder = false,
  className,
}: {
  name: string;
  /** 文件夹没有后缀，名称里有点也不拆 */
  folder?: boolean;
  className?: string;
}) {
  const { stem, extension } = splitName(name, folder);
  // “第 1.5 节的内容”这种点后面很长的，不是后缀
  const suffix = extension.length <= 8 ? extension : "";
  return (
    <span className={cx("flex min-w-0", className)} onPointerEnter={showWhole(name)}>
      <span className="truncate whitespace-pre">{suffix ? stem : name}</span>
      {suffix && <span className="shrink-0 whitespace-pre">{suffix}</span>}
    </span>
  );
}
