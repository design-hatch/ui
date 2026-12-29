import {
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useFocusReturn } from "@/components/ui/focus-return";
import { cx } from "@/components/ui/lib";
import { usePlatform } from "@/components/ui/platform";
import { useKept } from "../use-kept";
import { type Point, usePointerDrag } from "../use-pointer-drag";
import { type Area, keepIn, type Place, snap } from "./snap";

/** 菜单栏、任务栏多高 */
const BARS = { mac: { top: 33, bottom: 0 }, windows: { top: 0, bottom: 48 } };
/** 光标移开、也没在里面写字，这么久以后变半透明，单位毫秒 */
const REST = 3000;

const move = (start: Place, at: Point, from: Point): Place => ({
  x: start.x + at.x - from.x,
  y: start.y + at.y - from.y,
});

/** 桌面上的一个悬浮窗：拖空白处移动，靠边吸过去，移开几秒变半透明。真的应用里归外壳管 */
export function Floating({
  name,
  place,
  children,
}: {
  /** 记住拖到了哪里，同一屏里不能重复 */
  name: string;
  /** 一开始在哪，照画板 */
  place: Place;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const { top, bottom } = BARS[usePlatform()];
  const [kept, setPlace] = useKept<Place | null>(`place:${name}`, null);
  const now = kept ?? place;
  const [dragging, setDragging] = useState(false);
  const [resting, setResting] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);

  const focusReturn = useFocusReturn(box);

  const wake = () => {
    clearTimeout(wait.current);
    setResting(false);
  };
  const rest = () => {
    clearTimeout(wait.current);
    wait.current = setTimeout(() => {
      // 鼠标点过的按钮也有焦点，那不算正在用；写字的框和键盘停着的才算
      if (box.current?.querySelector(":focus-visible")) return;
      // 点着点着焦点没了，光标可能还停在上面
      if (!box.current?.matches(":hover")) setResting(true);
    }, REST);
  };

  const fit = (put: typeof snap, next: Place) => {
    const desktop = box.current?.offsetParent;
    if (!box.current || !desktop) return;
    const { offsetWidth: width, offsetHeight: height } = box.current;
    const area: Area = {
      left: 0,
      top,
      right: desktop.clientWidth,
      bottom: desktop.clientHeight - bottom,
    };
    const { x, y } = put(next, { width, height }, area);
    // 没动就不记，还照画板的位置
    setPlace((last) => (x === (last ?? place).x && y === (last ?? place).y ? last : { x, y }));
  };
  // 便签越写越高，伸出屏幕以前往上让
  const grow = useRef(() => {});
  useLayoutEffect(() => {
    grow.current = () => {
      if (!dragging) fit(keepIn, now);
    };
  });
  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(() => grow.current());
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const drag = usePointerDrag<Place>({
    onMove: (start, at, from) => {
      setDragging(true);
      fit(keepIn, move(start, at, from));
    },
    onDrop: (start, at, from) => {
      setDragging(false);
      fit(snap, move(start, at, from));
    },
    onCancel: (start) => {
      setDragging(false);
      setPlace(start);
    },
  });
  const press = (event: PointerEvent) => {
    if (!(event.target as Element).closest("button, textarea")) drag.press(event, now);
  };

  return (
    <div
      ref={box}
      style={{ left: now.x, top: now.y }}
      onPointerDown={press}
      onClickCapture={drag.onClickCapture}
      onPointerEnter={wake}
      onPointerLeave={rest}
      onFocus={(event: FocusEvent) => {
        wake();
        focusReturn.onFocus(event);
      }}
      onBlur={rest}
      className={cx(
        "absolute touch-none duration-ui-fast focus-within:z-1 motion-reduce:transition-none",
        dragging ? "z-1" : "transition-[left,top,opacity]",
        resting && !dragging && "opacity-60",
      )}
    >
      {children}
    </div>
  );
}
