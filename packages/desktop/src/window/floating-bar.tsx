"use client";

import { Fragment, type ReactNode, useRef } from "react";
import { Divider } from "../basic/divider.tsx";
import { mergeClasses, noDrag } from "../common/lib.ts";
import { floatingShadow } from "../parts/floating.ts";
import { fitGroups } from "../parts/toolbar-fit.ts";
import { More, Tool, type ToolbarTool, Tools, useRoom } from "../parts/tools.tsx";

export type FloatingBarGroup = {
  key: string;
  tools?: readonly ToolbarTool[];
  /** 选择框、按钮这类，排在这一组最前面，不会收起来。它自己停一次 Tab，不跟着方向键走 */
  content?: ReactNode;
};

export type FloatingBarProps = {
  /** 读屏念的名称，例如“编辑工具” */
  label: string;
  /** 组和组之间有竖线 */
  groups: readonly FloatingBarGroup[];
  /** “更多”里一直有的项目，用 MenuItem。放不下的工具也收在这里 */
  more?: ReactNode;
  /** 停止输入几秒以后传 true，变淡。鼠标移上去、焦点进来、菜单开着时照样看得清 */
  faded?: boolean;
  /** 只用来定位，例如 absolute inset-x-3 bottom-3。它占满这么宽，工具条在正中，两边的空白不挡鼠标 */
  className?: string;
  classNames?: {
    /** 工具条自己 */
    box?: string;
  };
};

/** 悬浮工具条 FloatingBar：浮在内容下方的一条工具。用鼠标点它，光标和选中的文字都还留在正文里 */
export function FloatingBar({
  label,
  groups,
  more,
  faded = false,
  className,
  classNames = {},
}: FloatingBarProps) {
  const place = useRef<HTMLDivElement>(null);
  const room = useRoom(place, (box) => {
    const contents = box.querySelectorAll<HTMLElement>("[data-content]");
    return [...contents].reduce((left, { offsetWidth }) => left - offsetWidth, box.clientWidth);
  });
  const { groups: shown, hidden } = fitGroups<ToolbarTool, FloatingBarGroup>(groups, room, !!more);
  return (
    <div ref={place} className={mergeClasses("pointer-events-none flex justify-center", className)}>
      <Tools
        label={label}
        onMouseDown={(event) => {
          // 弹出来的菜单里按鼠标也会传到这里，不管；里面放了输入框的，要点得进去
          const target = event.target as Element;
          if (event.currentTarget.contains(target) && !target.closest("input, textarea"))
            event.preventDefault();
        }}
        className={mergeClasses(
          "pointer-events-auto flex min-h-12 items-center gap-2 rounded-ui-xl bg-ui-bg-raised ground-ui-raised px-2 transition-opacity duration-ui-normal",
          floatingShadow,
          noDrag,
          faded &&
            "opacity-50 focus-within:opacity-100 hover:opacity-100 has-data-popup-open:opacity-100",
          classNames.box,
        )}
      >
        {shown.map(({ group: { key, content }, tools }, index) => (
          <Fragment key={key}>
            {index > 0 && <Divider orientation="vertical" />}
            <div className="flex items-center gap-0.5">
              {content && <div data-content="">{content}</div>}
              {tools.map((tool) => (
                <Tool key={tool.key} tool={tool} />
              ))}
            </div>
          </Fragment>
        ))}
        <More hidden={hidden}>{more}</More>
      </Tools>
    </div>
  );
}
