"use client";

import { Menu } from "@base-ui/react/menu";
import { useFocusReturn } from "@ui/base-web/focus-return";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mergeClasses } from "../common/lib.ts";
import { floatingBase, floatingMark, groupLine } from "../parts/floating.ts";
import { useCloseOnBlur } from "../common/platform.tsx";

export type TrayMenuProps = {
  /** 最上面一块，写现在怎么样，例如图标加“已同步”。读屏拿它当菜单的名称，里面不要放按钮 */
  header: ReactNode;
  /**
   * 选了一项、按了 Esc 或切到别处：让外壳把小窗口藏起来。它自己不会消失。
   * 点一次别处可能连着来两次，写成重复藏也没事的，不要写成开和关来回切
   */
  onClose: () => void;
  /** 出现时把焦点拿过来，方向键才有反应。只是摆出来看时传 false */
  autoFocus?: boolean;
  /** 用下拉菜单的 MenuItem、MenuDivider、MenuCheck。最后一项是退出 */
  children: ReactNode;
  /** 例如 w-80，默认宽 260 */
  className?: string;
  classNames?: { panel?: string; header?: string };
};

/**
 * 托盘菜单 TrayMenu：应用在后台时，点系统托盘的图标打开。它单独占一个透明的小窗口，一直开着，
 * 大小跟着内容，不带外边距。往哪边弹、什么时候出现由外壳决定，窗口四周要给影子留出位置
 */
export function TrayMenu({
  header,
  onClose,
  autoFocus = true,
  children,
  className,
  classNames,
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
    <div ref={box} {...focusReturn} className={mergeClasses("w-65", className)}>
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
              className={mergeClasses(
                floatingBase,
                "group/menu flex flex-col p-1",
                classNames?.panel,
              )}
            >
              <div
                id={heading}
                className={mergeClasses(
                  "flex items-center gap-2 p-2 text-ui-sm text-ui-text-primary",
                  classNames?.header,
                )}
              >
                {header}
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
