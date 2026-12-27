"use client";

import { Menu } from "@base-ui/react/menu";
import { Menubar } from "@base-ui/react/menubar";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cx, focusInner, layer, layerHover, noDrag } from "@/components/ui/lib";
import { accessKeyOf, matchAccessKey } from "@/components/ui/parts/access-keys";
import { AccessKeysShown, AccessText } from "@/components/ui/parts/access-text";
import { MenuPanel, type MenuWidth } from "@/components/ui/parts/menu-panel";
import { useCloseOnBlur, usePlatform } from "@/components/ui/platform";
import { readKeys } from "@/components/ui/shortcut";

export type MenuBarMenu = {
  /** 菜单名，访问键写在最后的括号里，例如“文件(F)”。同一条里不能重名 */
  label: string;
  /** MenuItem、MenuDivider、MenuSub、MenuCheck，都从 dropdown-menu 引用。名称同样可以写访问键：新建窗口(W) */
  content: ReactNode;
  disabled?: boolean;
  /** 最窄多少，和下拉菜单一样 */
  width?: MenuWidth;
};

export type MenuBarProps = {
  menus: readonly MenuBarMenu[];
  /** 只用来排布 */
  className?: string;
};

/**
 * 菜单栏 MenuBar：放进应用的全部功能，方便查找和记快捷键。在标题栏里，或者标题栏下面单独一行，离内容 8。
 * 只有 Windows 有；macOS 的在屏幕顶部，由系统画，用外壳的接口设置，这里什么都不显示。
 * 按一下 Alt 停到第一个，再按一下回到原处；Alt 加字母直接打开；打开以后按字母执行
 */
export function MenuBar(props: MenuBarProps) {
  return usePlatform() === "windows" ? <WindowsMenuBar {...props} /> : null;
}

/** 开着的对话框、命令面板，这时底下的菜单打不开 */
const MODAL = "[data-modal][data-open]";
const ITEM = "[role^=menuitem]:not([data-disabled])";

/** 这次按的是哪个字母或数字，换了输入法也认得。AltGr 报成 Ctrl+Alt，是在打字，不算 */
function pressedLetter(event: KeyboardEvent): string {
  if (!event.key || event.isComposing || event.getModifierState("AltGraph")) return "";
  const { key } = readKeys(event, "windows");
  return !event.ctrlKey && !event.metaKey && /^[a-z0-9]$/.test(key) ? key : "";
}

function WindowsMenuBar({ menus, className }: MenuBarProps) {
  const id = useId();
  const triggerId = (index: number) => `${id}-${index}`;
  const bar = useRef<HTMLDivElement>(null);
  /** 开着的是哪一个。受控，Alt 加字母才能直接打开，开着时也能换到另一个 */
  const [open, setOpen] = useState<string | null>(null);
  /** 按过 Alt，访问键带下划线 */
  const [marked, setMarked] = useState(false);
  /** 进菜单之前焦点在哪里，一般是正文。关掉以后回到那里 */
  const from = useRef<HTMLElement | null>(null);
  const current = menus.find(({ label, disabled }) => label === open && !disabled)?.label ?? null;

  const latest = useRef({ menus, current });
  useEffect(() => {
    latest.current = { menus, current };
  });

  const inBar = (element: Element | null) => !!bar.current?.contains(element);
  /** 从外面进来时记下 */
  const remember = () => {
    const { activeElement } = document;
    if (latest.current.current !== null || inBar(activeElement)) return;
    from.current = activeElement instanceof HTMLElement ? activeElement : null;
  };
  const back = () => {
    const target = from.current;
    if (target?.isConnected && target !== document.body) target.focus();
    else if (inBar(document.activeElement)) (document.activeElement as HTMLElement).blur();
  };
  const leave = () => {
    setMarked(false);
    if (latest.current.current !== null) setOpen(null);
    else back();
  };
  useCloseOnBlur(current !== null, () => setOpen(null));
  // 选完、点了别处，菜单收起，下划线也收起
  useEffect(() => {
    if (current === null && !bar.current?.contains(document.activeElement)) setMarked(false);
  }, [current]);

  const actions = useRef({ remember, leave });
  useEffect(() => {
    actions.current = { remember, leave };
  });
  useEffect(() => {
    /** Alt 按下以后还没碰过别的 */
    let alone = false;
    const active = () => latest.current.current !== null || inBar(document.activeElement);
    const onKeyDown = (event: KeyboardEvent) => {
      const { key, altKey, ctrlKey, metaKey, shiftKey, defaultPrevented } = event;
      if (key === "Alt") {
        if (event.repeat || defaultPrevented) return;
        alone = !ctrlKey && !metaKey && !shiftKey && !document.querySelector(MODAL);
        if (alone) setMarked(true);
        return;
      }
      alone = false;
      if (!altKey || defaultPrevented || document.querySelector(MODAL)) return;
      const letter = pressedLetter(event);
      const hit =
        letter &&
        latest.current.menus.find(
          ({ label, disabled }) => !disabled && accessKeyOf(label) === letter,
        );
      if (!hit) return;
      event.preventDefault();
      actions.current.remember();
      setMarked(true);
      setOpen(hit.label);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key !== "Alt") return;
      if (!alone || event.defaultPrevented) {
        if (!active()) setMarked(false);
        return;
      }
      alone = false;
      // 不然浏览器会去打开它自己的菜单
      event.preventDefault();
      if (active()) return actions.current.leave();
      actions.current.remember();
      const first = bar.current?.querySelector<HTMLElement>(ITEM);
      if (first) first.focus();
      else setMarked(false);
    };
    /** 按着 Alt 点了鼠标、转了滚轮，或者切到别的应用：不是单独按 Alt */
    const spoil = () => {
      alone = false;
    };
    const onBlur = () => {
      alone = false;
      setMarked(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", spoil, true);
    window.addEventListener("wheel", spoil, { capture: true, passive: true });
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", spoil, true);
      window.removeEventListener("wheel", spoil, true);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <AccessKeysShown value={marked}>
      <Menubar
        ref={bar}
        aria-label="应用菜单"
        onPointerDownCapture={remember}
        onFocus={({ relatedTarget, target }) => {
          // 用 Tab 走进来的。从自己的菜单里回来时不算
          if (!inBar(target) || inBar(relatedTarget) || latest.current.current !== null) return;
          if (relatedTarget instanceof HTMLElement && !relatedTarget.closest("[role=menu]"))
            from.current = relatedTarget;
        }}
        onBlur={({ relatedTarget }) => {
          if (latest.current.current === null && !inBar(relatedTarget)) setMarked(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || current !== null || !inBar(event.target as Element)) return;
          event.preventDefault();
          leave();
        }}
        // 下级菜单的按键不会传到上一级的面板，在最外面先接住
        onKeyDownCapture={pressItem}
        className={cx("flex min-h-8 items-center px-2", className)}
      >
        {menus.map(({ label, content, disabled, width }, index) => (
          <Menu.Root
            key={label}
            disabled={disabled}
            open={label === current}
            triggerId={triggerId(index)}
            onOpenChange={(next) =>
              setOpen((last) => (next ? label : last === label ? null : last))
            }
          >
            <Menu.Trigger
              id={triggerId(index)}
              aria-keyshortcuts={
                accessKeyOf(label) ? `Alt+${accessKeyOf(label).toUpperCase()}` : undefined
              }
              className={cx(
                "flex min-h-6 shrink-0 cursor-default items-center rounded-ui-sm px-2 text-ui-sm whitespace-nowrap select-none",
                layer,
                focusInner,
                noDrag,
                disabled ? "text-ui-text-disabled" : cx("text-ui-text-primary", layerHover),
              )}
            >
              <AccessText>{label}</AccessText>
            </Menu.Trigger>
            <MenuPanel
              side="bottom"
              align="start"
              sideOffset={4}
              width={width}
              // 换到旁边的菜单时一定要返回 false：焦点回了正文，刚打开的那个会跟着关掉。
              // 选的那一项自己挪走了焦点，例如“查找”，也不再抢回来
              finalFocus={() => {
                if (latest.current.current !== null) return false;
                const { activeElement } = document;
                const moved =
                  activeElement &&
                  activeElement !== document.body &&
                  !inBar(activeElement) &&
                  !activeElement.closest("[role=menu]");
                if (moved) return false;
                return from.current?.isConnected ? from.current : true;
              }}
            >
              {content}
            </MenuPanel>
          </Menu.Root>
        ))}
      </Menubar>
    </AccessKeysShown>
  );
}

/** 菜单开着时按字母：执行那一项，下级菜单里也一样 */
function pressItem(event: ReactKeyboardEvent) {
  if (event.altKey) return;
  const letter = pressedLetter(event.nativeEvent);
  const target = event.target as HTMLElement;
  const menu = letter && target.closest("[role=menu]");
  if (!menu) return;
  const items = [...menu.querySelectorAll<HTMLElement>(ITEM)];
  // 一项里除了名称还有快捷键、补充的字，名称在前面
  const keys = items.map(
    ({ children }) =>
      [...children].map(({ textContent }) => accessKeyOf(textContent)).find(Boolean) ?? "",
  );
  const now = items.findIndex((item) => item.contains(target));
  const hit = matchAccessKey(keys, letter, now);
  const item = hit && items[hit.index];
  if (!item) return;
  event.preventDefault();
  event.stopPropagation();
  // 执行时不先停过去：Base UI 会晚一步再把焦点放到停着的那一项，抢走命令自己挪好的焦点
  if (hit.run) item.click();
  else item.focus();
}
