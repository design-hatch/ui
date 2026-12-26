"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  Children,
  type FocusEvent,
  isValidElement,
  type PointerEvent,
  type ReactNode,
  type TouchEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusRing } from "@/components/ui/lib";
import { dotMotion } from "@/components/ui/transitions";

export type CarouselProps = {
  /** 读屏念的名称，例如“产品截图” */
  label: string;
  /**
   * 一个子元素是一张，铺满画面，例如 <img src="…" alt="…" />。整张能点的写成链接，里面再放图。
   * 会增减的要写 key
   */
  children: ReactNode;
  /**
   * 每 5 秒翻一张，下面多一个暂停按钮。鼠标、键盘焦点在里面或手指按着时先停下，
   * 访客打开“减弱动态效果”时不自动翻
   */
  autoPlay?: boolean;
  /** 只用来排布 */
  className?: string;
};

/** 自动播放时每张停多久，单位毫秒 */
const STAY = 5000;

/**
 * 轮播 Carousel：截图和案例。多数人只看第一张，重要的信息不放在里面。
 * 手机上跟手滑，露出的下一张一直伸到屏幕边，所以外面左右至少要留 16，例如放在 pageWidth 里；平板和桌面用箭头，翻到头接着从另一头来
 */
export function Carousel({ label, children, autoPlay = false, className }: CarouselProps) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const track = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);
  const current = Math.max(0, Math.min(reached, count - 1));
  /** 点了箭头、圆点以后要滑到第几张。路上经过的不算，免得圆点来回跳 */
  const goal = useRef<number>(undefined);
  const [spoken, setSpoken] = useState("");
  const still = useSyncExternalStore(watchStill, isStill, notYet);
  const { held, ...holding } = useHeld();
  /** 访客自己按过暂停或继续以后，就听他的 */
  const [choice, setChoice] = useState<boolean>();
  const playing = choice ?? (autoPlay && still !== true);

  /** 换到这一张。焦点停在要滑走的那张里时跟着过来，那张马上锁住，不然会掉回页面开头 */
  const reach = (own: HTMLElement, to: number) => {
    const slide = own.children[to];
    const at = document.activeElement;
    if (slide instanceof HTMLElement && at !== own && own.contains(at) && !slide.contains(at))
      slide.focus({ preventScroll: true });
    setReached(to);
  };
  const follow = () => {
    const own = track.current;
    if (!own) return;
    if (goal.current !== undefined) {
      if (Math.abs(stopOf(own, goal.current) - own.scrollLeft) > 1) return;
      goal.current = undefined;
    }
    reach(own, nearest(own));
  };
  const letGo = () => {
    goal.current = undefined;
  };
  const go = (to: number) => {
    const own = track.current;
    if (!own) return;
    const next = (to + count) % count;
    const left = stopOf(own, next);
    goal.current = Math.abs(left - own.scrollLeft) > 1 ? next : undefined;
    reach(own, next);
    own.scrollTo({ left });
  };
  /** 人点的才让读屏念，自动翻的不念 */
  const turn = (to: number) => {
    go(to);
    setSpoken(placeOf((to + count) % count, count));
  };

  // 脚本接上以前可能已经滑到别的一张了
  useLayoutEffect(() => {
    if (track.current) setReached(nearest(track.current));
  }, []);

  const advance = useRef(() => {});
  useEffect(() => {
    advance.current = () => go(current + 1);
  });
  const running = autoPlay && playing && !held && count > 1;
  // current 变了就重新数，刚翻过的一张也停满 5 秒
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => !document.hidden && advance.current(), STAY);
    return () => clearInterval(timer);
  }, [running, current]);

  if (count === 0) return null;
  return (
    <section
      aria-roledescription="轮播"
      aria-label={label}
      {...holding}
      className={cx("relative flex min-w-0 flex-col gap-4 ui-tablet:gap-5", className)}
    >
      <div className="flex min-w-0 items-center ui-tablet:gap-5">
        {count > 1 && (
          <IconButton
            variant="elevated"
            size="lg"
            icon={<ChevronLeft />}
            label="上一张"
            onClick={() => turn(current - 1)}
            className="max-ui-tablet:hidden"
          />
        )}
        <div
          ref={track}
          // 能滚动的一块，浏览器会让它停一次 Tab。翻页用箭头和圆点，这里不停
          tabIndex={-1}
          onScroll={follow}
          onScrollEnd={() => {
            letGo();
            follow();
          }}
          onWheel={letGo}
          onTouchStart={letGo}
          onKeyDown={letGo}
          className={cx(
            "relative flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus:outline-none motion-safe:scroll-smooth",
            // 四周多留一点，放得下影子和焦点描边，停住时旁边那张正好在外面
            "-mt-2 -mb-3.5 pt-2 pb-3.5",
            "max-ui-tablet:-mx-4 max-ui-tablet:scroll-px-4 max-ui-tablet:gap-3 max-ui-tablet:px-4",
            "ui-tablet:-mx-2.5 ui-tablet:scroll-px-2.5 ui-tablet:gap-5 ui-tablet:px-2.5",
          )}
        >
          {slides.map((slide, index) => (
            <div
              key={isValidElement(slide) ? slide.key : index}
              role="group"
              aria-roledescription="幻灯片"
              aria-label={placeOf(index, count)}
              tabIndex={-1}
              // 手机上点露出来的那一条边，就翻到那一张
              onClick={index === current ? undefined : () => turn(index)}
              className={cx(
                "aspect-4/3 shrink-0 snap-start snap-always overflow-hidden rounded-ui-2xl bg-ui-bg-sunken has-[>*>:focus-visible]:outline-2 has-[>*>:focus-visible]:outline-ui-border-focus",
                focusRing,
                "ui-tablet:aspect-auto ui-tablet:h-90 ui-tablet:w-full ui-tablet:rounded-ui-3xl ui-tablet:shadow-ui-sm ui-desktop:h-110",
                count > 1 ? "max-ui-tablet:w-[calc(100%-2rem)]" : "max-ui-tablet:w-full",
              )}
            >
              <div
                // 看不到的几张停不进去。脚本接上以前先不锁，那时还翻不了页
                inert={still !== undefined && index !== current}
                className="flex size-full *:size-full *:object-cover"
              >
                {slide}
              </div>
            </div>
          ))}
        </div>
        {count > 1 && (
          <IconButton
            variant="elevated"
            size="lg"
            icon={<ChevronRight />}
            label="下一张"
            onClick={() => turn(current + 1)}
            className="max-ui-tablet:hidden"
          />
        )}
      </div>
      {count > 1 && (
        <div className="flex items-center justify-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`第 ${index + 1} 张`}
                aria-current={index === current || undefined}
                onClick={() => turn(index)}
                className={cx(
                  // 圆点只有 8，上下能点的范围扩到 44，左右和旁边的平分
                  "relative h-2 rounded-ui-full before:absolute before:-inset-x-1 before:-top-4 before:-bottom-5",
                  index === current ? "w-6 bg-ui-border-selected" : "w-2 bg-ui-border-default",
                  dotMotion,
                  focusRing,
                )}
              />
            ))}
          </div>
          {autoPlay && (
            <IconButton
              size="sm"
              icon={playing ? <Pause /> : <Play />}
              label={playing ? "暂停自动播放" : "继续自动播放"}
              onClick={() => setChoice(!playing)}
              className="-my-3"
            />
          )}
        </div>
      )}
      <span role="status" className="sr-only">
        {spoken}
      </span>
    </section>
  );
}

const placeOf = (index: number, count: number) => `第 ${index + 1} 张，共 ${count} 张`;

/** 第几张停住时滚到哪里。最后一张在手机上滚不到最左边，停在滚得到的最远处 */
function stopOf(track: HTMLElement, index: number) {
  const [first, slide] = [track.children[0], track.children[index]];
  if (!(first instanceof HTMLElement && slide instanceof HTMLElement)) return 0;
  return Math.min(slide.offsetLeft - first.offsetLeft, track.scrollWidth - track.clientWidth);
}

/** 现在离哪一张最近 */
function nearest(track: HTMLElement) {
  const away = Array.from(track.children, (_, index) =>
    Math.abs(stopOf(track, index) - track.scrollLeft),
  );
  return Math.max(0, away.indexOf(Math.min(...away)));
}

/** 鼠标、键盘焦点在里面，或手指按着 */
function useHeld() {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const lift = ({ touches }: TouchEvent) => setTouched(touches.length > 0);
  return {
    held: hovered || focused || touched,
    // 触摸以后浏览器会补一次移入，却没有移出，只认鼠标
    onPointerEnter: ({ pointerType }: PointerEvent) => setHovered(pointerType === "mouse"),
    onPointerLeave: () => setHovered(false),
    // 点过、摸过的按钮也有焦点，人早就走开了，只认键盘停上来的
    onFocus: ({ target }: FocusEvent) => setFocused(target.matches(":focus-visible")),
    onBlur: ({ currentTarget, relatedTarget }: FocusEvent) => {
      if (!currentTarget.contains(relatedTarget)) setFocused(false);
    },
    onTouchStart: () => setTouched(true),
    onTouchEnd: lift,
    onTouchCancel: lift,
  };
}

const STILL = "(prefers-reduced-motion: reduce)";
const isStill = () => matchMedia(STILL).matches;
/** 服务端和脚本接上以前还不知道 */
const notYet = () => undefined;
function watchStill(change: () => void) {
  const query = matchMedia(STILL);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}
