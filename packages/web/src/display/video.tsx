"use client";

import { Play } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { Button } from "../basic/button.tsx";
import { cx, focusEdge, mergeClasses } from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";
import { StatusIcon } from "../feedback/status-icon.tsx";

export type VideoCaption = {
  /** 字幕文件的地址，格式是 WebVTT（.vtt） */
  src: string;
  /** 语言代码，例如 zh-CN */
  lang: string;
  /** 播放器的字幕菜单里写的名称，例如“简体中文” */
  label: string;
};

export type VideoProps = {
  /** 视频文件的地址，用各家浏览器都能放的 MP4（H.264） */
  src: string;
  /** 视频的标题，读屏念它 */
  title: string;
  /** 写好的封面，例如 <img src="…" alt="" />，会裁切铺满 */
  poster: ReactNode;
  /** 必须提供，默认打开第一种。没有人说话、不需要字幕的传空数组 */
  captions: readonly VideoCaption[];
  /** 时长，单位秒，写在封面右下角 */
  duration?: number;
  /** 视频和字幕放在别的域名时要写 anonymous，那边也要允许跨域，不然字幕加载不了 */
  crossOrigin?: "anonymous" | "use-credentials";
  /** 减弱动态效果时转圈停住，写在它下面的字，平时只给读屏念 */
  loadingText?: ReactNode;
  failedText?: ReactNode;
  retryLabel?: ReactNode;
  /** 排布、定宽度和圆角，高度按 16:9 算 */
  className?: string;
};

/** 视频 Video：先显示封面，点了才加载和播放。播放时用浏览器自带的控制条 */
export function Video(props: VideoProps) {
  // 换了地址就是另一个视频，从封面重新开始
  return <Player key={props.src} {...props} />;
}

type Stage = "cover" | "loading" | "playing" | "failed";

/** 双击的第二下最晚隔多久，单位毫秒，和系统默认的一样 */
const DOUBLE = 500;

function Player({
  src,
  title,
  poster,
  captions,
  duration,
  crossOrigin,
  loadingText = "正在加载视频",
  failedText = "视频无法播放，请稍后重试",
  retryLabel = "重试",
  className,
}: VideoProps) {
  const [stage, setStage] = useState<Stage>("cover");
  const video = useRef<HTMLVideoElement>(null);
  const retry = useRef<HTMLElement>(null);
  /** 播到一半断了，重试时从这里接着放 */
  const from = useRef(0);
  const length = lengthOf(duration);
  /** 刚点过播放。双击的第二下会落到播放器上，把刚开始的视频又暂停，先挡一会儿 */
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    if (!fresh) return;
    const timer = setTimeout(() => setFresh(false), DOUBLE);
    return () => clearTimeout(timer);
  }, [fresh]);
  // 有的框架换页时只把离开的页面藏起来，不停下来会在后面接着响
  useLayoutEffect(() => () => video.current?.pause(), []);

  const start = () => {
    // 马上画出来，在这一下点击里就开始播放：有的浏览器过后再播会拦下来
    flushSync(() => {
      setStage(src ? "loading" : "failed");
      setFresh(true);
    });
    // 点的按钮没了，焦点交给播放器，接着按空格就能暂停。没有地址时只有“重试”
    (video.current ?? retry.current)?.focus({ preventScroll: true });
    video.current?.play().catch((reason: unknown) => {
      // 省电模式这类不让自动开始的，露出控制条由人来点。放不了的走 onError
      if (reason instanceof DOMException && reason.name === "NotAllowedError") setStage("playing");
    });
  };
  const fail = () => {
    const own = video.current;
    const focused = own !== null && own === document.activeElement;
    // 重试时没加载出来，进度是 0，留着上一次断开的地方
    from.current = own?.currentTime || from.current;
    flushSync(() => setStage("failed"));
    if (focused) retry.current?.focus({ preventScroll: true });
  };
  const show = () => setStage("playing");

  return (
    <div
      onMouseDown={(event) => {
        // 按在封面和遮罩上，焦点仍留在播放器
        if (stage === "loading" || fresh) event.preventDefault();
      }}
      className={mergeClasses(
        "relative aspect-video w-full min-w-0 rounded-ui-2xl ground-ui-media bg-ui-bg-media *:rounded-[inherit] forced-colors:border",
        className,
      )}
    >
      {(stage === "loading" || stage === "playing") && (
        <video
          ref={video}
          src={src}
          aria-label={title}
          controls
          playsInline
          tabIndex={0}
          crossOrigin={crossOrigin}
          onLoadedMetadata={({ currentTarget }) => {
            if (from.current > 0) currentTarget.currentTime = from.current;
            from.current = 0;
          }}
          onLoadedData={show}
          onPlaying={show}
          onError={fail}
          onKeyDown={(event) => holdStarter(event, stage === "loading")}
          className={cx("absolute inset-0 size-full", focusEdge)}
        >
          {captions.map((caption, index) => (
            <track
              key={caption.src}
              kind="captions"
              src={caption.src}
              srcLang={caption.lang}
              label={caption.label}
              default={index === 0}
            />
          ))}
        </video>
      )}
      {(stage === "cover" || stage === "loading") && (
        <div className="absolute inset-0 overflow-hidden *:size-full *:object-cover">{poster}</div>
      )}
      {stage === "cover" && (
        <button
          type="button"
          aria-label={`播放视频：${title}${length ? `，时长 ${length.spoken}` : ""}`}
          onClick={start}
          className={cx("group/play absolute inset-0 size-full", focusEdge)}
        >
          <span className="absolute inset-0 m-auto flex size-18 items-center justify-center rounded-ui-full bg-ui-brand-solid text-ui-brand-on-solid shadow-ui-lg transition-colors duration-ui-fast group-hover/play:bg-ui-brand-solid-hover group-active/play:bg-ui-brand-solid-pressed forced-colors:border">
            <Play aria-hidden size={32} />
          </span>
          {length && (
            <span className="absolute right-3 bottom-3 flex min-h-6.5 items-center rounded-ui-full bg-ui-bg-media-overlay px-2 font-ui-number text-ui-sm font-ui-medium text-ui-text-on-media forced-colors:border forced-colors:bg-[Canvas]">
              {length.clock}
            </span>
          )}
        </button>
      )}
      {stage === "loading" && (
        // 很快就好的不闪一下，等 1 秒才压暗、转圈
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ui-bg-media-overlay text-ui-md text-ui-text-on-media transition-opacity delay-1000 duration-ui-normal ease-ui-enter starting:opacity-0"
        >
          <Spinner size={40} />
          {/* 减弱动态效果时转圈停住，要有字才看得出在等 */}
          <span className="sr-only motion-reduce:not-sr-only">{loadingText}</span>
        </div>
      )}
      {stage === "failed" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <StatusIcon tone="error" size={28} />
          <p role="alert" className="text-ui-md text-ui-text-on-media">
            {failedText}
          </p>
          <Button ref={retry} size="md" onClick={start}>
            {retryLabel}
          </Button>
        </div>
      )}
      {fresh && <div className="absolute inset-0" />}
    </div>
  );
}

/** 按着回车不放、连按两次时，第二下会落到播放器上，把刚开始的视频又暂停。还没开始放之前先不理 */
function holdStarter(event: KeyboardEvent, loading: boolean) {
  if ((event.key === "Enter" || event.key === " ") && (loading || event.repeat))
    event.preventDefault();
}

/** 时长写成 1:48 或 1:02:03，读屏念“1 分 48 秒”。不是正数的不显示 */
function lengthOf(duration: number | undefined) {
  const total = Math.round(duration ?? 0);
  if (!(total > 0 && total < Number.POSITIVE_INFINITY)) return undefined;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = total % 60;
  const two = (value: number) => String(value).padStart(2, "0");
  return {
    clock: hours > 0 ? `${hours}:${two(minutes)}:${two(seconds)}` : `${minutes}:${two(seconds)}`,
    spoken: [
      hours > 0 && `${hours} 小时`,
      minutes > 0 && `${minutes} 分`,
      seconds > 0 && `${seconds} 秒`,
    ]
      .filter(Boolean)
      .join(" "),
  };
}
