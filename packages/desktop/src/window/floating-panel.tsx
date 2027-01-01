"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { IconButton, type IconButtonProps } from "../basic/icon-button.tsx";
import { useFocusReturn } from "../common/focus-return.ts";
import { mergeClasses, noDrag } from "../common/lib.ts";
import { expandMotion, riseMotion } from "../parts/transitions.ts";

const CollapsedContext = createContext(false);

export type FloatingPanelClassNames = {
  header?: string;
  /** 跟着收起的那一块 */
  content?: string;
};

export type FloatingPanelProps = ComponentProps<"section"> & {
  /** 从有变成没有时传，出现时往上移 8，离开时淡出。一直在的不用传 */
  open?: boolean;
  /** 收起以后还露着的那一行，收起按钮用 FloatingPanelToggle。不能收起的不传，内容直接写在里面 */
  header?: ReactNode;
  /** 收成一行。不传时组件自己管 */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  defaultCollapsed?: boolean;
  children?: ReactNode;
  classNames?: FloatingPanelClassNames;
};

/** Base UI 的 Root 会多画一层 div，这里只要它管状态 */
const noBox = ({ children }: { children?: ReactNode }) => <>{children}</>;

/**
 * 悬浮面板 FloatingPanel：浮在内容上面的一块，压在白卡片上也看得清边，例如角上的传输进度、查找栏；
 * 没有标题栏的小窗口自己就是它。放在哪里、多宽、里面怎么排写在 className 里。
 * 离开时焦点还在里面的，回到进来之前的地方
 */
export function FloatingPanel({
  open = true,
  header,
  collapsed: controlled,
  onCollapsedChange,
  defaultCollapsed = false,
  className,
  classNames = {},
  onFocus,
  ref,
  children,
  ...rest
}: FloatingPanelProps) {
  const box = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => box.current as HTMLElement, []);
  const focus = useFocusReturn(box, open);
  const [own, setOwn] = useState(defaultCollapsed);
  const collapsed = controlled ?? own;
  return (
    <Collapsible.Root open={open} render={noBox}>
      <Collapsible.Panel
        render={<section />}
        {...rest}
        ref={box as RefObject<HTMLDivElement | null>}
        inert={!open}
        onFocus={(event) => {
          focus.onFocus(event);
          onFocus?.(event);
        }}
        className={mergeClasses(
          "rounded-ui-lg bg-ui-bg-raised ground-ui-raised shadow-ui-floating forced-colors:outline",
          noDrag,
          riseMotion,
          header !== undefined && "overflow-clip",
          className,
        )}
      >
        {header === undefined ? (
          children
        ) : (
          <CollapsedContext value={collapsed}>
            <Collapsible.Root
              open={!collapsed}
              onOpenChange={(next) => {
                setOwn(!next);
                onCollapsedChange?.(!next);
              }}
              render={noBox}
            >
              <div
                className={mergeClasses(
                  "flex min-h-10 items-center gap-1 pr-2 pl-3",
                  classNames.header,
                )}
              >
                {header}
              </div>
              <Collapsible.Panel className={mergeClasses(expandMotion, classNames.content)}>
                {children}
              </Collapsible.Panel>
            </Collapsible.Root>
          </CollapsedContext>
        )}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

/** 收起和展开 FloatingPanel 的按钮，写在它的 header 里 */
export function FloatingPanelToggle(props: Partial<Omit<IconButtonProps, "onClick">>) {
  const collapsed = use(CollapsedContext);
  return (
    <Collapsible.Trigger
      render={
        <IconButton
          icon={collapsed ? ChevronUp : ChevronDown}
          label={collapsed ? "展开" : "收起"}
          size="sm"
          {...props}
        />
      }
    />
  );
}
