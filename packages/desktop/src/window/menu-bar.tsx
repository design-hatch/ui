"use client";

import { Menu } from "@base-ui/react/menu";
import { Menubar } from "@base-ui/react/menubar";
import { ChevronRight, Menu as MenuIcon } from "lucide-react";
import {
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { cx, focusInner, layer, layerHover, mergeClasses, noDrag } from "../common/lib.ts";
import { accessKeyOf, matchAccessKey } from "../parts/access-keys.ts";
import { AccessKeysShown, AccessText } from "../parts/access-text.tsx";
import { menuRow } from "../parts/floating.ts";
import { MenuPanel, type MenuWidth } from "../parts/menu-panel.tsx";
import { useCloseOnBlur, usePlatform } from "../common/platform.tsx";
import { readKeys } from "../parts/shortcut-keys.ts";
import { isTaken } from "../parts/key-taken.ts";
import { TitleBarMenu, useFolded } from "../parts/title-bar-room.ts";

export type MenuBarMenu = {
  /** 菜单名，访问键写在最后的括号里，例如“文件(F)”。同一条里不能重名 */
  label: string;
  /** MenuItem、MenuDivider、MenuSub、MenuCheck，都从 dropdown-menu 引用。名称同样可以写访问键：新建窗口(W)，带省略号的写成 打开(O)… */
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
 * 按一下 Alt 停到第一个，再按一下回到原处；停在上面时按字母、或者 Alt 加字母直接打开；
 * 打开以后按字母执行，一直按着 Alt 也一样。
 * 在 TitleBar 的 leading 里放不下时，整条收成一个按钮，点开是这几个菜单，按键照旧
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

const BAR = "flex min-h-8 items-center px-2";
const NAME = "flex min-h-6 shrink-0 items-center px-2 text-ui-sm whitespace-nowrap";

function WindowsMenuBar({ menus, className }: MenuBarProps) {
  const id = useId();
  /** 菜单名，收成按钮以后是里面带下级的一项 */
  const triggerId = (index: number) => `${id}-${index}`;
  const bar = useRef<HTMLDivElement>(null);
  /** 收成按钮以后，看不见的一整条，用来量原来有多宽 */
  const copy = useRef<HTMLDivElement>(null);
  const folded = useFolded(use(TitleBarMenu), () => copy.current ?? bar.current);
  /** 开着的是哪一个。受控，Alt 加字母才能直接打开，开着时也能换到另一个 */
  const [open, setOpen] = useState<string | null>(null);
  /** 收成按钮以后，按钮的菜单开着 */
  const [allOpen, setAllOpen] = useState(false);
  /** 收成按钮以后，用 Alt 加字母要打开的那一个。按钮的菜单刚打开时会先停到第一项，等它停好再开 */
  const [wanted, setWanted] = useState<string | null>(null);
  /** 按过 Alt，访问键带下划线 */
  const [marked, setMarked] = useState(false);
  /**
   * 进菜单之前焦点在哪里，一般是正文。关掉以后回到那里；原来哪里都没有的是 null，关掉以后也没有。
   * 从窗口开头用 Tab 走进来的，记的是菜单名自己，关掉以后留在这一条里
   */
  const from = useRef<HTMLElement | null>(null);
  /** 正在用 Alt 或鼠标进来，刚记过了 */
  const entering = useRef(false);
  /** 焦点停在这一条上，或者在打开的菜单里 */
  const held = useRef(false);
  const current = menus.find(({ label, disabled }) => label === open && !disabled)?.label ?? null;

  /** 有菜单开着 */
  const shownAny = current !== null || allOpen;
  const close = () => {
    setOpen(null);
    setAllOpen(false);
    setWanted(null);
  };

  // 开着的被禁用、被拿掉了：清掉，不然它回来时自己又弹开
  if (open !== null && current === null) setOpen(null);
  // 收成按钮、放回一整条的那一下，开着的都关掉
  const [wasFolded, setWasFolded] = useState(folded);
  if (wasFolded !== folded) {
    setWasFolded(folded);
    close();
  }

  const latest = useRef({ menus, current, shownAny, folded });
  useLayoutEffect(() => {
    latest.current = { menus, current, shownAny, folded };
  });

  const inBar = (element: Element | null) => !!bar.current?.contains(element);
  /** 按 Alt 停到哪里：第一个能打开的菜单名，或者收成的那个按钮 */
  const firstStop = () => stopIn(bar.current);
  /** 从外面进来时记下 */
  const remember = () => {
    const { activeElement } = document;
    if (latest.current.shownAny || inBar(activeElement)) return;
    from.current =
      activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null;
    entering.current = true;
    setTimeout(() => {
      entering.current = false;
    });
  };
  const back = () => {
    if (from.current?.isConnected && !inBar(from.current)) from.current.focus();
    else if (inBar(document.activeElement)) (document.activeElement as HTMLElement).blur();
  };
  const leave = () => {
    setMarked(false);
    if (latest.current.shownAny) close();
    else back();
  };
  useCloseOnBlur(shownAny, close);
  // 选完、点了别处，菜单收起，下划线也收起
  useEffect(() => {
    if (shownAny || bar.current?.contains(document.activeElement)) return;
    setMarked(false);
    held.current = false;
  }, [shownAny]);

  // 收成按钮、放回一整条时，原来停着的菜单名没了，停到换上来的那个
  useLayoutEffect(() => {
    if (!held.current || document.activeElement !== document.body) return;
    const stop = stopIn(bar.current);
    // 从自己这里进来的，以后还是留在这一条里
    if (from.current && !from.current.isConnected) from.current = stop ?? null;
    entering.current = true;
    stop?.focus();
    entering.current = false;
  }, [folded]);

  /**
   * 用 Alt 加字母打开、用 ← → 换过去的，和 Windows 自己的程序一样停到第一项。
   * Base UI 先把焦点放到面板上；鼠标正好停在菜单会出现的地方时，带下级的一项还会把焦点抢过去。
   * 所以多看一会儿，直到按了键、鼠标真的动了
   */
  const byKey = useRef(false);
  /** 上一次开着的是哪一个 */
  const shown = useRef<string | null>(null);
  useEffect(() => {
    const last = shown.current;
    shown.current = current;
    // 开着的菜单整个被拿掉，没有谁来放回焦点
    if (current === null && last !== null && document.activeElement === document.body)
      if (!latest.current.menus.some(({ label }) => label === last)) from.current?.focus();
    if (current === null || !byKey.current) return;
    byKey.current = false;
    const trigger = triggerId(latest.current.menus.findIndex(({ label }) => label === current));
    let left = 20;
    let frame = 0;
    const look = () => {
      const panel = panelOf(trigger);
      const first = panel?.querySelector<HTMLElement>(ITEM);
      const { activeElement } = document;
      // 收成按钮时，焦点还会在上一级停一下
      const near =
        panel?.contains(activeElement) ||
        (latest.current.folded && !!activeElement?.closest("[role=menu]"));
      if (first && activeElement !== first && near) first.focus();
      if (left-- > 0) frame = requestAnimationFrame(look);
    };
    const stop = () => cancelAnimationFrame(frame);
    const onMove = ({ movementX, movementY }: PointerEvent) => {
      if (movementX !== 0 || movementY !== 0) stop();
    };
    const onKey = ({ repeat }: KeyboardEvent) => {
      if (!repeat) stop();
    };
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("keydown", onKey, true);
    look();
    return () => {
      stop();
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("keydown", onKey, true);
    };
    // 只看换了哪一个菜单
  }, [current]);

  const actions = useRef({ remember, leave, triggerId, firstStop });
  useEffect(() => {
    actions.current = { remember, leave, triggerId, firstStop };
  });
  useEffect(() => {
    if (wanted === null) return;
    const trigger = actions.current.triggerId(
      latest.current.menus.findIndex(({ label }) => label === wanted),
    );
    /** 还没打开时又按的字母，打开以后再给它，按得快也不会丢 */
    let typed: KeyboardEvent | undefined;
    let asked = false;
    let left = 30;
    let frame = 0;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Alt") return;
      if (!pressedLetter(event)) return setWanted(null);
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) typed = event;
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey, true);
    };
    const look = () => {
      const first = panelOf(trigger)?.querySelector<HTMLElement>(ITEM);
      if (first || left-- === 0) {
        stop();
        setWanted(null);
        first?.focus();
        if (typed) first?.dispatchEvent(new KeyboardEvent("keydown", typed));
        return;
      }
      const item = document.getElementById(trigger);
      if (!asked && item && document.activeElement?.closest("[role=menu]")) {
        asked = true;
        item.focus();
        byKey.current = true;
        setOpen(wanted);
      }
      frame = requestAnimationFrame(look);
    };
    window.addEventListener("keydown", onKey, true);
    look();
    return stop;
  }, [wanted]);

  useEffect(() => {
    /** Alt 按下以后还没碰过别的 */
    let alone = false;
    const active = () => latest.current.shownAny || inBar(document.activeElement);
    const onKeyDown = (event: KeyboardEvent) => {
      const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
      if (key === "Alt") {
        if (event.repeat || isTaken(event)) return;
        alone = !ctrlKey && !metaKey && !shiftKey && !document.querySelector(MODAL);
        if (alone) setMarked(true);
        return;
      }
      // 停在菜单名上时不用再按 Alt
      const ready = altKey || (!latest.current.shownAny && inBar(document.activeElement));
      if (!ready || isTaken(event) || document.querySelector(MODAL)) return;
      const letter = pressedLetter(event);
      const hit =
        letter &&
        latest.current.menus.find(
          ({ label, disabled }) => !disabled && accessKeyOf(label) === letter,
        );
      if (!hit) return;
      event.preventDefault();
      // 按住不放只算一次
      if (event.repeat) return;
      actions.current.remember();
      setMarked(true);
      if (latest.current.folded) {
        if (!latest.current.shownAny) actions.current.firstStop()?.focus();
        setAllOpen(true);
        if (latest.current.current !== hit.label) setWanted(hit.label);
        return;
      }
      byKey.current = latest.current.current !== hit.label;
      // 先经过菜单名，接着按 ← → 才从这一个算起，不是从上次停的那个
      if (byKey.current)
        document
          .getElementById(actions.current.triggerId(latest.current.menus.indexOf(hit)))
          ?.focus();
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
      const first = actions.current.firstStop();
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
    /** 菜单里的按键不一定传到 window，在最外面看 */
    const onAnyKey = ({ key }: KeyboardEvent) => {
      if (key !== "Alt") alone = false;
    };
    window.addEventListener("keydown", onAnyKey, true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", spoil, true);
    window.addEventListener("wheel", spoil, { capture: true, passive: true });
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onAnyKey, true);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", spoil, true);
      window.removeEventListener("wheel", spoil, true);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  /** 写在最外面一层，一整条和收成按钮时都一样。里面菜单的事件也会传到这里 */
  const outer = {
    onPointerDownCapture: remember,
    onFocus: ({ relatedTarget, target }: ReactFocusEvent) => {
      held.current = true;
      // 开着时换到旁边的。Base UI 自己也会换，但刚按 Esc 关过的那一个它这次不开
      const to = folded ? undefined : menus.find((_, index) => triggerId(index) === target.id);
      if (latest.current.shownAny && to && !to.disabled) setOpen(to.label);
      // 用 Tab 走进来的。从自己的菜单里回来时不算
      if (!inBar(target) || inBar(relatedTarget) || latest.current.shownAny) return;
      if (relatedTarget instanceof HTMLElement) {
        if (!relatedTarget.closest("[role=menu]")) from.current = relatedTarget;
      } else if (!entering.current) from.current = target as HTMLElement;
    },
    onBlur: ({ relatedTarget }: ReactFocusEvent) => {
      if (document.hasFocus()) held.current = false;
      if (!latest.current.shownAny && !inBar(relatedTarget)) setMarked(false);
    },
    // 下级菜单的按键不会传到上一级的面板，在最外面先接住
    onKeyDownCapture: (event: ReactKeyboardEvent) => {
      // 收成的按钮带文字提示，等它先接的话，这一下只关掉提示
      if (event.key === "Escape" && !shownAny && inBar(event.target as Element)) {
        event.preventDefault();
        leave();
        return;
      }
      if (!folded && current !== null && (event.key === "ArrowLeft" || event.key === "ArrowRight"))
        byKey.current = true;
      const trigger = triggerId(menus.findIndex(({ label }) => label === current));
      pressItem(event, current === null ? null : panelOf(trigger));
    },
  };
  // 换到旁边的菜单时一定要返回 false：焦点回了正文，刚打开的那个会跟着关掉。
  // 选的那一项自己挪走了焦点，例如“查找”，也不再抢回来
  const finalFocus = () => {
    if (latest.current.shownAny) return false;
    const { activeElement } = document;
    const moved =
      activeElement &&
      activeElement !== document.body &&
      !inBar(activeElement) &&
      !activeElement.closest("[role=menu]");
    if (moved || from.current === null) return false;
    // true 是回到打开它的菜单名
    return !from.current.isConnected || inBar(from.current) || from.current;
  };
  const change = (label: string, next: boolean) =>
    setOpen((last) => (next ? label : last === label ? null : last));
  const keyOf = (label: string) =>
    accessKeyOf(label) ? `Alt+${accessKeyOf(label).toUpperCase()}` : undefined;

  if (folded)
    return (
      <AccessKeysShown value={marked}>
        <div ref={bar} {...outer} className={mergeClasses("flex", className)}>
          <Menu.Root
            open={allOpen}
            onOpenChange={(next) => {
              if (next) setAllOpen(true);
              else close();
            }}
          >
            <Menu.Trigger render={<IconButton icon={MenuIcon} label="应用菜单" />} />
            <MenuPanel side="bottom" align="start" sideOffset={4} finalFocus={finalFocus}>
              {menus.map(({ label, content, disabled, width }, index) => (
                <Menu.SubmenuRoot
                  key={label}
                  disabled={disabled}
                  open={label === current}
                  onOpenChange={(next) => change(label, next)}
                >
                  <Menu.SubmenuTrigger
                    id={triggerId(index)}
                    aria-keyshortcuts={keyOf(label)}
                    className={cx(
                      menuRow,
                      "not-data-disabled:text-ui-text-primary data-popup-open:after:bg-ui-bg-pressed",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">
                      <AccessText>{label}</AccessText>
                    </span>
                    <ChevronRight
                      size={16}
                      className={cx("shrink-0", !disabled && "text-ui-text-secondary")}
                    />
                  </Menu.SubmenuTrigger>
                  {/* 4 是间隔，往上收 4 让第一项和这一行对齐 */}
                  <MenuPanel
                    side="right"
                    align="start"
                    sideOffset={4}
                    alignOffset={-4}
                    width={width}
                    // 只关这一级时回到上一级的这一项，整个关掉时和按钮的菜单回同一个地方
                    finalFocus={() => latest.current.shownAny || finalFocus()}
                  >
                    {content}
                  </MenuPanel>
                </Menu.SubmenuRoot>
              ))}
            </MenuPanel>
          </Menu.Root>
          <div aria-hidden className="invisible absolute size-0 overflow-hidden">
            <div ref={copy} className={mergeClasses(BAR, className, "w-max")}>
              {menus.map(({ label }) => (
                <span key={label} className={NAME}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </AccessKeysShown>
    );
  return (
    <AccessKeysShown value={marked}>
      <Menubar ref={bar} aria-label="应用菜单" {...outer} className={mergeClasses(BAR, className)}>
        {menus.map(({ label, content, disabled, width }, index) => (
          <Menu.Root
            key={label}
            disabled={disabled}
            open={label === current}
            triggerId={triggerId(index)}
            onOpenChange={(next, { reason }) => {
              // ← → 换过去时报的是 trigger-focus，鼠标移过去、点开的先报别的
              if (next && reason !== "trigger-focus") byKey.current = false;
              change(label, next);
            }}
          >
            <Menu.Trigger
              id={triggerId(index)}
              aria-keyshortcuts={keyOf(label)}
              className={cx(
                NAME,
                "cursor-default rounded-ui-sm select-none",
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
              finalFocus={finalFocus}
            >
              {content}
            </MenuPanel>
          </Menu.Root>
        ))}
      </Menubar>
    </AccessKeysShown>
  );
}

const stopIn = (bar: HTMLElement | null) =>
  bar?.querySelector<HTMLElement>(`${ITEM}, button[aria-haspopup]`);

const panelOf = (trigger: string) =>
  document.querySelector<HTMLElement>(`[role=menu][aria-labelledby="${trigger}"]`);

/** 菜单开着时按字母：执行那一项，下级菜单里也一样。先在这个菜单里找，没有才轮到别的菜单 */
function pressItem(event: ReactKeyboardEvent, panel: HTMLElement | null) {
  // 按着 Alt 加字母不放，不能打开以后接着执行里面同一个字母的
  const letter = event.repeat ? "" : pressedLetter(event.nativeEvent);
  const target = event.target as HTMLElement;
  // 刚打开、焦点还没放进去的那一下，看打开的这一个
  const menu = letter && (target.closest("[role=menu]") ?? panel);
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
  // 执行时不先停过去：Base UI 会晚一步再把焦点放到停着的那一项，抢走命令自己挪好的焦点。
  // 打开下级菜单的要停过去，高亮才跟着走
  if (!hit.run || item.ariaHasPopup) item.focus();
  if (hit.run) item.click();
}
