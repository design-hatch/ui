import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cx } from "@/components/ui/lib";
import type { ScreenName } from "../layouts/names";
import type { Platform } from "../platform";
import { useAppearance } from "../theme";
import { listenFrame } from "./frame";
import type { Size } from "./screen-setup";

/** 描边由里面的 WindowFrame 画。影子要画在框外面，所以在这里；框是方的，圆角也在这里裁一次 */
const LOOKS = {
  mac: "rounded-ui-xl shadow-ui-lg",
  windows: "rounded-ui-md shadow-ui-lg",
  /** 铺满屏幕，四边都贴着 */
  full: "",
  /** 画的是整个桌面，不是一个窗口 */
  desktop: "rounded-ui-lg",
};

/**
 * 打开哪一屏。外面换了一屏就重新载入；是框里自己换过去、外面再跟着改的，不重新载入。
 * 返回的 round 用作 key
 */
function useOpened(name: ScreenName) {
  const [asked, setAsked] = useState(name);
  const [showing, setShowing] = useState(name);
  const [opened, setOpened] = useState({ name, round: 0 });
  if (asked !== name) {
    setAsked(name);
    if (showing !== name) {
      setShowing(name);
      setOpened({ name, round: opened.round + 1 });
    }
  }
  return { opened, setShowing };
}

/** 一个窗口：用 iframe 打开 /layout/<屏名>，窗口多宽、有没有焦点都由框算，和真的窗口一样 */
export function WindowView({
  name,
  size,
  platform,
  look = platform,
  scale = 1,
  inactive = false,
  untouchable = false,
  frameRef,
  onScreen,
  children,
}: {
  name: ScreenName;
  size: Size;
  platform: Platform;
  look?: keyof typeof LOOKS;
  /** 只缩小看到的样子，框里的宽度不变 */
  scale?: number;
  /** 打开以后不把焦点给它，看窗口在后面的样子 */
  inactive?: boolean;
  /** 正在拖外面的边：光标划过框时，事件不能被它收走 */
  untouchable?: boolean;
  frameRef?: Ref<HTMLIFrameElement>;
  /** 框里换到了哪一屏，刚打开时也会来一次 */
  onScreen?: (name: ScreenName) => void;
  /** 盖在窗口上面的，例如能拖的边 */
  children?: ReactNode;
}) {
  const appearance = useAppearance();
  const { opened, setShowing } = useOpened(name);
  const frame = useRef<HTMLIFrameElement>(null);
  useImperativeHandle(frameRef, () => frame.current as HTMLIFrameElement, [opened.round]);

  const latest = useRef(onScreen);
  useEffect(() => {
    latest.current = onScreen;
  });
  useEffect(
    () =>
      listenFrame(frame.current, "showcase-screen", (next) => {
        setShowing(next);
        latest.current?.(next);
      }),
    [opened.round, setShowing],
  );

  /** 打开以后焦点还在外面，里面就全是没有焦点的灰色。里面的输入框、上面的菜单已经有了就不抢 */
  const focus = () => {
    const box = frame.current;
    if (!inactive && !box?.contentDocument?.hasFocus() && !box?.hasAttribute("data-menu-open"))
      box?.contentWindow?.focus();
  };

  return (
    // 缩小用 transform，占的地方不会跟着变，所以外面另写缩小以后的大小
    <div
      className="relative shrink-0"
      style={{ width: size.width * scale, height: size.height * scale }}
    >
      <div
        className={cx("origin-top-left overflow-hidden", LOOKS[look])}
        style={{ ...size, transform: scale === 1 ? undefined : `scale(${scale})` }}
      >
        <iframe
          key={opened.round}
          ref={frame}
          title={name}
          src={`/layout/${encodeURIComponent(opened.name)}`}
          data-platform={platform}
          data-appearance={appearance}
          data-full-screen={look === "full" ? "" : undefined}
          onLoad={focus}
          className={cx("block size-full bg-ui-bg-page", untouchable && "pointer-events-none")}
        />
      </div>
      {children}
    </div>
  );
}
