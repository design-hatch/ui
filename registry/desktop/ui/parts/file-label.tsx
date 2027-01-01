"use client";

import { cx } from "@/components/ui/lib";
import { splitName } from "@/components/ui/file-name";
import { labelParts } from "@/components/ui/parts/label-parts";

/**
 * 放不下、被截断时才有的系统提示：几百行里不必每行都包一个文字提示。
 * 写在外面一层的 onPointerEnter 上，看的是里面第一个元素截没截断
 */
export const showWhole = (name: string) => (event: { currentTarget: HTMLElement }) => {
  const head = event.currentTarget.firstElementChild;
  event.currentTarget.title = head && head.scrollWidth > head.clientWidth ? name : "";
};

export type FileLabelProps = {
  name: string;
  /** 文件夹没有后缀，名称里有点也不拆 */
  folder?: boolean;
  className?: string;
};

/** 文件名：一行放不下时截掉中间，留着最后两个字和后缀，例如“新版首页…终稿.docx”。鼠标停上去写全名 */
export function FileLabel({ name, folder = false, className }: FileLabelProps) {
  // 名称里真的有换行时写成一行，不然只看得到第一行
  const line = name.replace(/\s*[\r\n]+\s*/g, " ");
  const { head, tail } = labelParts(splitName(line, folder), folder);
  return (
    <span
      className={cx("relative flex min-w-0 overflow-hidden", className)}
      onPointerEnter={showWhole(name)}
    >
      <span aria-hidden={tail ? true : undefined} className="truncate whitespace-pre">
        {head}
      </span>
      {tail && (
        <>
          <span aria-hidden="true" className="shrink-0 whitespace-pre">
            {tail}
          </span>
          {/* 分成两段的，读屏会在中间多念一个空格，所以给它整个的名称 */}
          <span className="sr-only">{line}</span>
        </>
      )}
    </span>
  );
}
