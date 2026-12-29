import {
  cloneElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { useFocusReturn } from "@/components/ui/focus-return";
import { isComposing } from "@/components/ui/lib";
import { useCloseOnBlur } from "@/components/ui/platform";
import { Toaster } from "@/components/ui/toast";
import { DesktopBackdrop } from "../../stage/desktop-backdrop";
import { useFocusAcrossScreens } from "./use-focus-across-screens";

/**
 * 桌面，托盘图标能点：点了开，再点收起。真的应用里开关小窗口、放在屏幕哪里都归外壳，
 * 这里照着做一遍，页面自己不知道
 */
export function TrayDesktop({
  open,
  onOpenChange,
  attached = false,
  behind,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 小窗口是从托盘图标下面展开的，开着时图标保持按下的样子 */
  attached?: boolean;
  /** 垫在后面的“其他应用” */
  behind?: ReactNode;
  children: ReactNode;
}) {
  const desktop = useFocusAcrossScreens();
  /** 按下去的那一刻开没开着。按在图标上时小窗口已经先收起来了，不能再当成要打开 */
  const wasOpen = useRef(open);
  const now = useRef(open);
  useLayoutEffect(() => {
    now.current = open;
  });
  useEffect(() => {
    const note = () => (wasOpen.current = now.current);
    addEventListener("pointerdown", note, { capture: true });
    return () => removeEventListener("pointerdown", note, { capture: true });
  }, []);
  const tray = (trigger: ReactElement) =>
    cloneElement(trigger as ReactElement<Record<string, unknown>>, {
      "aria-expanded": attached ? open : undefined,
      "data-popup-open": attached && open ? "" : undefined,
      onClick: ({ detail }: MouseEvent) => {
        // detail 是 0 的是键盘按的，按之前没有东西先收起来
        onOpenChange(!(detail === 0 ? open : wasOpen.current));
      },
    });
  return (
    <DesktopBackdrop ref={desktop} tray={tray}>
      {behind}
      {children}
      <Toaster />
    </DesktopBackdrop>
  );
}

/** 点别处、按 Esc、切到别的应用就收起的小窗口。位置写在 className 里 */
export function Dismissable({
  className,
  onClose,
  children,
}: {
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const focusReturn = useFocusReturn(box);
  const latest = useRef(onClose);
  useLayoutEffect(() => {
    latest.current = onClose;
  });
  useCloseOnBlur(true, onClose);
  useEffect(() => {
    const element = box.current;
    // 里面没有自己拿焦点的，停在整块上，按 Esc 才有反应
    if (!element?.contains(document.activeElement)) element?.focus();
    const press = ({ target }: PointerEvent) => {
      // 从这里展开的菜单画在外面，这一下是给它的
      if (document.querySelector("[data-floating][data-open]")) return;
      // 点轻提示也不算点别处
      if ((target as Element).closest('[aria-label="提示"]')) return;
      if (!element?.contains(target as Node)) latest.current();
    };
    addEventListener("pointerdown", press, { capture: true });
    return () => removeEventListener("pointerdown", press, { capture: true });
  }, []);
  const onKeyDown = (event: KeyboardEvent) => {
    // 菜单里按的 Esc 也会传到这里，它已经收起菜单了
    if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
    if (box.current?.contains(event.target as Node)) onClose();
  };
  return (
    <div
      ref={box}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      {...focusReturn}
      className={`absolute outline-none ${className}`}
    >
      {children}
    </div>
  );
}
