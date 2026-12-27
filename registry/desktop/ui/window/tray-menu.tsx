"use client";

import { Menu } from "@base-ui/react/menu";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useFocusReturn } from "@/components/ui/focus-return";
import { cx } from "@/components/ui/lib";
import { floatingBase, floatingMark, groupLine } from "@/components/ui/parts/floating";
import { useCloseOnBlur } from "@/components/ui/platform";
import { StatusIcon, type StatusTone } from "@/components/ui/status-icon";

export type TrayMenuProps = {
  tone: StatusTone;
  /** 现在怎么样，例如“已同步”“离线” */
  title: string;
  /** 补充一句，例如“刚刚”“联网后自动继续” */
  detail?: string;
  /**
   * 选了一项、按了 Esc 或切到别处：让外壳把小窗口藏起来。它自己不会消失。
   * 点一次别处可能连着来两次，写成重复藏也没事的，不要写成开和关来回切
   */
  onClose: () => void;
  /** 出现时把焦点拿过来，方向键才有反应。只是摆出来看时传 false */
  autoFocus?: boolean;
  /** 用下拉菜单的 MenuItem、MenuDivider、MenuCheck。最后一项是退出 */
  children: ReactNode;
};

/**
 * 托盘菜单 TrayMenu：应用在后台时，点系统托盘的图标打开。它单独占一个透明的小窗口，一直开着，
 * 大小跟着内容，不带外边距。往哪边弹、什么时候出现由外壳决定，窗口四周要给影子留出位置
 */
export function TrayMenu({
  tone,
  title,
  detail,
  onClose,
  autoFocus = true,
  children,
}: TrayMenuProps) {
  const heading = useId();
  const box = useRef<HTMLDivElement>(null);
  const [home, setHome] = useState<HTMLElement | null>(null);
  // 菜单要放进这一层里，等它有了再画
  useLayoutEffect(() => setHome(box.current), []);
  // 不是单独的小窗口，关了就从页面上拿掉的，焦点回到点开它的地方
  const focusReturn = useFocusReturn(box);
  const popup = useRef<HTMLDivElement>(null);
  /** 关一次换一个，下次出现时不会还停在上次选的那一项 */
  const [round, setRound] = useState(0);
  /** 关的时候焦点在菜单里：换了新的一份以后还放回菜单上，不然键盘就没反应了 */
  const inside = useRef(false);
  const close = () => {
    if (box.current?.contains(document.activeElement)) inside.current = true;
    setRound((now) => now + 1);
    onClose();
  };
  useCloseOnBlur(true, close);

  useEffect(() => {
    if (!autoFocus || !home) return;
    const take = () => popup.current?.focus({ preventScroll: true });
    take();
    // 外壳藏起来再显示时，页面没有重新加载
    window.addEventListener("focus", take);
    return () => window.removeEventListener("focus", take);
  }, [autoFocus, home, round]);

  return (
    <div ref={box} {...focusReturn} className="w-65">
      <Menu.Root key={round} open modal={false} onOpenChange={(open) => !open && close()}>
        <Menu.Portal container={home}>
          {/* 不贴着谁，就排在这里。没有可以贴的，它会一直等着、不露出来，所以 opacity 也要写 */}
          <Menu.Positioner style={{ position: "static", transform: "none", opacity: 1 }}>
            <Menu.Popup
              {...floatingMark}
              ref={(node) => {
                popup.current = node;
                if (node && inside.current) node.focus({ preventScroll: true });
                if (node) inside.current = false;
              }}
              // 类型里没有写，实际收：不传的话，一出现就会把焦点拿走
              {...{ initialFocus: autoFocus }}
              finalFocus={false}
              aria-labelledby={heading}
              className={cx(floatingBase, "group/menu flex flex-col p-1")}
            >
              <div id={heading} className="flex items-center gap-2 p-2">
                <StatusIcon tone={tone} size={20} />
                <span className="flex min-w-0 flex-col">
                  <span className="text-ui-sm font-semibold wrap-anywhere text-ui-text-primary">
                    {title}
                  </span>
                  {detail && (
                    <span className="text-ui-xs wrap-anywhere text-ui-text-secondary">
                      {detail}
                    </span>
                  )}
                </span>
              </div>
              <div aria-hidden className={groupLine} />
              {children}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
