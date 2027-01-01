import { Menu } from "@base-ui/react/menu";
import { Menubar } from "@base-ui/react/menubar";
import { Check, CircleDashed } from "lucide-react";
import {
  Fragment,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { BrandLogo } from "@ui/desktop/brand-logo";
import { cx } from "@ui/desktop/lib";
import { ariaShortcut, shortcutText } from "@ui/desktop/shortcut";
import {
  APP_MENUS,
  type CommandId,
  type CommandState,
  menuLabel,
  useShortcutOf,
} from "../layouts/commands";
import { NOW } from "../samples/now";
import { tellFrame, useFrameCommands } from "./frame";

/** 菜单栏里的一格。整条高都能点，看得见的底只有 24 高 */
const CELL = cx(
  "relative isolate flex h-full shrink-0 cursor-default items-center px-2.5 outline-none",
  "before:absolute before:inset-x-0 before:inset-y-[4.5px] before:-z-1 before:rounded-ui-full",
  "focus-visible:before:outline-2 focus-visible:before:outline-ui-border-focus data-popup-open:before:bg-ui-bg-pressed",
);

/** 展开的菜单里的一行。和应用里的菜单不同：行矮一些，停在哪一行是实心的 */
const ROW = cx(
  "group/row flex h-6 cursor-default items-center gap-1 rounded-ui-md pr-3 pl-2 whitespace-nowrap outline-none",
  "data-disabled:text-ui-text-disabled",
  "not-data-disabled:data-highlighted:bg-ui-brand-solid not-data-disabled:data-highlighted:text-ui-brand-on-solid",
);

export type SystemBarProps = {
  /** 菜单栏管的是哪个窗口：WindowView 的 frameRef 给的 iframe。没有窗口时菜单里都是灰的 */
  frame?: HTMLIFrameElement | null;
  /** 一打开就展开哪个菜单，写它的名字 */
  openMenu?: string;
  /** 点托盘图标展开什么，把 trigger 交给 TrayMenu、Popover */
  tray?: (trigger: ReactElement) => ReactNode;
};

/**
 * macOS 屏幕顶上的菜单栏。真的应用里由系统画，用外壳的接口照 APP_MENUS.mac 设置，
 * 这里只用来看菜单里有什么、在什么位置
 */
export function SystemBar({ frame = null, openMenu, tray }: SystemBarProps) {
  const icon = <BrandLogo type="glyph" inherit />;
  const today = new Date(NOW.replace(" ", "T"));
  const date = today.toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
  const weekday = today.toLocaleDateString("zh-CN", { weekday: "short" });
  return (
    <div className="absolute inset-x-0 top-0 flex h-[33px] pr-3 pl-2.5 text-ui-sm font-medium whitespace-pre text-system-bar select-none">
      {/* 系统的标志不能放，用虚线圆圈占位 */}
      <span aria-hidden className={CELL}>
        <CircleDashed size={13} />
      </span>
      <AppMenus frame={frame} openMenu={openMenu} />
      <div className="ml-auto flex">
        {tray ? (
          tray(
            <button type="button" aria-label="应用名" className={CELL}>
              {icon}
            </button>,
          )
        ) : (
          <span className={CELL}>{icon}</span>
        )}
        <Status />
        <span className={CELL}>{`${date} ${weekday}  ${NOW.slice(11)}`}</span>
      </div>
    </div>
  );
}

function AppMenus({ frame, openMenu }: { frame: HTMLIFrameElement | null; openMenu?: string }) {
  const states = useFrameCommands(frame);
  const prefix = useId();
  const [open, setOpen] = useState<string | null>(null);
  const popup = useRef<HTMLDivElement>(null);
  // 点了窗口里、切到别的应用时收起
  useEffect(() => {
    if (open === null) return;
    const listening = new AbortController();
    const { signal } = listening;
    const close = () => setOpen(null);
    frame?.contentWindow?.addEventListener("pointerdown", close, { capture: true, signal });
    // 窗口里原来开着菜单的，它收起时照例把焦点还给原来那一处，不是点了那里：再拿回来
    const onBlur = () => setTimeout(() => (document.hasFocus() ? popup.current?.focus() : close()));
    addEventListener("blur", onBlur, { signal });
    return () => listening.abort();
  }, [open, frame]);

  /** 框里报来了各条命令的样子再展开，不然会先闪一下全是灰的 */
  const ready = states !== null;
  useEffect(() => {
    if (!ready || !openMenu) return;
    // 先停到这一个上，再按左右键才是从它走到旁边的
    document.getElementById(`${prefix}-${openMenu}`)?.focus();
    setOpen(openMenu);
  }, [ready, openMenu, prefix]);

  useEffect(() => {
    if (!frame) return;
    if (open !== null) {
      frame.setAttribute("data-menu-open", "");
      return;
    }
    if (!frame.hasAttribute("data-menu-open")) return;
    // 收起以后焦点回到窗口里。等一帧：点菜单栏收起时，焦点晚一步才落在点的那里。
    // 点了这一页外面才收起的，不抢回来
    const next = requestAnimationFrame(() => {
      if (document.hasFocus()) frame.contentWindow?.focus();
      frame.removeAttribute("data-menu-open");
    });
    return () => cancelAnimationFrame(next);
  }, [open, frame]);

  return (
    <Menubar aria-label="应用菜单" className="flex">
      {APP_MENUS.mac.map(({ label, groups }, order) => {
        /** 有能打勾的，全部留出勾的位置 */
        const checks = groups.flat().some((id) => states?.[id]?.checked !== undefined);
        return (
          <Menu.Root
            key={label}
            open={label === open}
            triggerId={`${prefix}-${label}`}
            onOpenChange={(next) =>
              setOpen((last) => (next ? label : last === label ? null : last))
            }
          >
            {/* 第一个是应用自己的名字，比别的粗 */}
            <Menu.Trigger
              id={`${prefix}-${label}`}
              className={cx(CELL, order === 0 && "font-bold")}
            >
              {label}
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner
                align="start"
                sideOffset={1}
                alignOffset={-3}
                className="z-50 outline-none"
              >
                <Menu.Popup
                  ref={label === open ? popup : undefined}
                  finalFocus={frame ? false : undefined}
                  className="min-w-50 rounded-ui-lg border border-ui-border-default bg-ui-bg-raised ground-ui-raised p-1 text-ui-sm text-ui-text-primary shadow-[var(--shadow-ui-lg),0_3px_10px_var(--ui-shadow-lg-color)] outline-none select-none"
                >
                  {groups.map((ids, index) => (
                    <Fragment key={ids[0]}>
                      {index > 0 && (
                        <Menu.Separator
                          className={cx(
                            "my-1.25 mr-3 h-px bg-ui-border-default",
                            checks ? "ml-6.5" : "ml-2",
                          )}
                        />
                      )}
                      {ids.map((id) => (
                        <Row
                          key={id}
                          id={id}
                          state={states?.[id]}
                          checks={checks}
                          onRun={() => tellFrame(frame, "showcase-run", id)}
                        />
                      ))}
                    </Fragment>
                  ))}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        );
      })}
    </Menubar>
  );
}

function Row({
  id,
  state,
  checks,
  onRun,
}: {
  id: CommandId;
  /** 没有就是窗口现在做不了 */
  state: CommandState | undefined;
  checks: boolean;
  onRun: () => void;
}) {
  const checked = state?.checked;
  const shortcut = useShortcutOf()(id);
  return (
    <Menu.Item
      disabled={!state || state.disabled}
      onClick={onRun}
      aria-keyshortcuts={ariaShortcut(shortcut, "mac")}
      className={ROW}
      {...(checked !== undefined && { role: "menuitemcheckbox", "aria-checked": checked })}
    >
      {checks && <span className="w-3.5 shrink-0">{checked && <Check size={14} />}</span>}
      <span className="flex-1">{menuLabel(id, "mac", state?.label)}</span>
      <span
        aria-hidden
        className="pl-6 not-group-data-disabled/row:not-group-data-highlighted/row:text-ui-text-tertiary"
      >
        {shortcutText(shortcut, "mac")}
      </span>
    </Menu.Item>
  );
}

/** 电池、网络、控制中心，照设计稿画的 */
const Status = () => (
  <>
    <span aria-hidden className={cx(CELL, "gap-px")}>
      <span className="h-3 w-[23px] rounded-ui-sm bg-system-bar" />
      <span className="h-1 w-[1.5px] rounded-ui-full bg-system-bar" />
    </span>
    <span aria-hidden className={CELL}>
      <svg width={16} height={12} viewBox="0 0 16 12" fill="none" stroke="currentColor">
        <path
          strokeWidth={2.2}
          d="M.72 4.32a10.3 10.3 0 0 1 14.56 0M3.55 7.15a6.3 6.3 0 0 1 8.9 0"
        />
        <path stroke="none" fill="currentColor" d="M8 11.6 5.6 9.2a3.4 3.4 0 0 1 4.8 0z" />
      </svg>
    </span>
    <span aria-hidden className={CELL}>
      <svg width={14} height={14} viewBox="0 0 14 14" fill="currentColor">
        <rect
          x={0.6}
          y={0.6}
          width={12.8}
          height={5.3}
          rx={2.65}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
        />
        <rect x={2} y={1.9} width={4.2} height={2.7} rx={1.35} />
        <path
          fillRule="evenodd"
          d="M3.25 7.5h7.5a3.25 3.25 0 0 1 0 6.5h-7.5a3.25 3.25 0 0 1 0-6.5m7.4 1.2a2.05 2.05 0 1 0 0 4.1 2.05 2.05 0 0 0 0-4.1"
        />
      </svg>
    </span>
  </>
);
