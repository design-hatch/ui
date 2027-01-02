"use client";

// 工具栏和悬浮工具条共用：一排工具按钮，放不下的收进“更多”

import { Toolbar as Base } from "@base-ui/react/toolbar";
import { useFocusKeep, useFocusReturn } from "@ui/base-web/focus-return";
import { Ellipsis } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IconButton } from "../basic/icon-button.tsx";
import type { IconComponent } from "../common/lib.ts";
import type { Shortcut } from "../common/shortcut.ts";
import {
  DropdownMenu,
  MenuCheck,
  MenuDivider,
  MenuItem,
  MenuSub,
} from "../window/dropdown-menu.tsx";
import type { Room } from "./toolbar-fit.ts";

/** 从工具打开的浮层贴着谁，给 Popover 的 anchor。工具收进、放出“更多”以后，浮层跟着换地方 */
export type ToolAnchor = { getBoundingClientRect: () => DOMRect; contextElement: Element };

export type ToolbarTool = {
  key: string;
  icon: IconComponent;
  label: string;
  /** 只写出来，按键用 useShortcut 接 */
  shortcut?: Shortcut;
  /** 能切换的传 true 或 false，例如“列表”“加粗” */
  selected?: boolean;
  disabled?: boolean;
  /** 要在旁边打开浮层时，拿 from 当 Popover 的 anchor */
  onSelect?: (from: ToolAnchor) => void;
  /** 点了展开菜单，例如“排序”：放 MenuChoices、MenuItem。收进“更多”以后变成下一级 */
  menu?: ReactNode;
  /** 一直留在外面，排在最后，例如开关检查器。只用在 Toolbar 里 */
  pinned?: boolean;
};

/** 每次画完、外框或者里面哪一块变了宽度，都重新量一遍 */
export function useRoom(
  box: RefObject<HTMLElement | null>,
  measure: (box: HTMLElement) => number,
): Room {
  const [room, setRoom] = useState(Number.POSITIVE_INFINITY);
  const [button, setButton] = useState(0);
  const update = useRef(() => {});
  useLayoutEffect(() => {
    update.current = () => {
      // 藏起来时量到的是 0，不算变窄
      if (!box.current?.offsetWidth) return;
      setRoom(measure(box.current));
      // 应用可以改控件的高，图标按钮跟着变宽，所以不写死
      const first = box.current.querySelector<HTMLElement>("[data-tool], [data-more]");
      if (first) setButton(first.offsetWidth);
    };
    update.current();
  });
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => update.current());
    for (const part of [element, ...element.children]) observer.observe(part);
    return () => observer.disconnect();
  }, [box]);
  return { room, button };
}

/** 一排工具，Tab 只停一次，方向键走。停着的那个收起来时，焦点去“更多”；整排没了就回到进来之前的地方 */
export function Tools({
  label,
  children,
  ...rest
}: { label: string } & Omit<ComponentProps<typeof Base.Root>, "aria-label">) {
  const root = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(root);
  const keep = useFocusKeep(
    root,
    () =>
      root.current?.querySelector<HTMLElement>("[data-more]") ??
      root.current?.querySelector<HTMLElement>("button"),
  );
  return (
    <Base.Root
      ref={root}
      aria-label={label}
      onFocus={(event) => {
        leave.onFocus(event);
        keep.onFocus();
      }}
      onBlur={keep.onBlur}
      {...rest}
    >
      {children}
    </Base.Root>
  );
}

/** 贴着这个工具，它收起来以后贴着“更多” */
function anchorAt(button: Element, key: string): ToolAnchor {
  const bar = button.closest("[role=toolbar]") ?? button;
  const own = `[data-tool="${CSS.escape(key)}"]`;
  let last = button.getBoundingClientRect();
  return {
    contextElement: bar,
    getBoundingClientRect: () => {
      const now = bar.querySelector(own) ?? bar.querySelector("[data-more]");
      // 整排都没了时停在原来的地方
      if (now?.isConnected) last = now.getBoundingClientRect();
      return last;
    },
  };
}

export function Tool({ tool }: { tool: ToolbarTool }) {
  const { key, icon, label, shortcut, selected, disabled, onSelect, menu } = tool;
  const button = (
    <Base.Button
      data-tool={key}
      disabled={disabled}
      onClick={({ currentTarget }) => onSelect?.(anchorAt(currentTarget, key))}
      render={
        <IconButton
          icon={icon}
          label={label}
          shortcut={shortcut}
          selected={selected}
          // 刚按完就变成禁用的，例如撤销到头，焦点还在它上面
          focusableWhenDisabled
        />
      }
    />
  );
  return menu ? <DropdownMenu trigger={button}>{menu}</DropdownMenu> : button;
}

/** 放不下的工具都在里面。children 是本来就有的项目 */
export function More({
  hidden,
  children,
}: {
  hidden: readonly ToolbarTool[];
  children?: ReactNode;
}) {
  const button = useRef<HTMLButtonElement>(null);
  if (hidden.length === 0 && !children) return null;
  return (
    <DropdownMenu
      trigger={
        <Base.Button
          ref={button}
          data-more=""
          render={<IconButton icon={Ellipsis} label="更多" />}
        />
      }
    >
      {hidden.map(({ key, icon, label, shortcut, selected, disabled, onSelect, menu }) => {
        const run = () => button.current && onSelect?.(anchorAt(button.current, key));
        if (menu)
          return (
            <MenuSub key={key} icon={icon} label={label} disabled={disabled}>
              {menu}
            </MenuSub>
          );
        return selected === undefined ? (
          <MenuItem key={key} icon={icon} shortcut={shortcut} disabled={disabled} onSelect={run}>
            {label}
          </MenuItem>
        ) : (
          <MenuCheck
            key={key}
            checked={selected}
            onCheckedChange={run}
            shortcut={shortcut}
            disabled={disabled}
          >
            {label}
          </MenuCheck>
        );
      })}
      {hidden.length > 0 && children && <MenuDivider />}
      {children}
    </DropdownMenu>
  );
}
