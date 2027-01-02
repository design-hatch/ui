import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@ui/desktop/lib";
import { Choice } from "../choice";
import { SCREENS } from "../layouts/catalog";
import { SCREEN_NAMES, type ScreenName } from "../layouts/names";
import { PLATFORMS, setPlatform, useChosenPlatform } from "../platform";
import { APPEARANCES, setAppearance, useAppearance } from "../theme";
import { ResizeEdges } from "./resize-edges";
import { isFullScreen, PRESETS, sameSize, setupOf, type Size, sizeText } from "./screen-setup";
import { WindowView } from "./window-view";
import { setZoom, useZoom, ZOOMS } from "./zoom";

/** 窗口四边留的空，影子和能拖的边都在里面 */
const PADDING = 32;

/** 往前、往后最近的一屏做好的 */
function neighbor(name: ScreenName, step: 1 | -1) {
  const at = SCREEN_NAMES.indexOf(name);
  const rest = step > 0 ? SCREEN_NAMES.slice(at + 1) : SCREEN_NAMES.slice(0, at).reverse();
  return rest.find((other) => other in SCREENS);
}

/** 放窗口的地方有多大，浏览器窗口变了跟着变 */
function useRoom(area: RefObject<HTMLElement | null>): Size {
  const [room, setRoom] = useState<Size>({ width: Infinity, height: Infinity });
  useLayoutEffect(() => {
    const box = area.current;
    if (!box) return;
    const measure = () =>
      setRoom({ width: box.clientWidth - 2 * PADDING, height: box.clientHeight - 2 * PADDING });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [area]);
  return room;
}

const plainLink =
  "flex h-7 items-center gap-1 rounded-ui-sm px-1.5 text-ui-text-secondary hover:bg-ui-bg-hover hover:text-ui-text-primary";

function Step({
  to,
  label,
  children,
}: {
  to: ScreenName | undefined;
  label: string;
  children: ReactNode;
}) {
  if (!to) return <span className="flex px-1.5 text-ui-text-disabled">{children}</span>;
  return (
    <Link
      to="/window/$name"
      params={{ name: to }}
      aria-label={`${label}：${to}`}
      title={`${label}：${to}`}
      className={plainLink}
    >
      {children}
    </Link>
  );
}

/** 台子：按画板的大小放一个窗口，里面是真的页面。上面换大小、平台、外观，拖窗口的边也能改大小 */
export function WindowStage({ name }: { name: ScreenName }) {
  const setup = setupOf(name);
  const chosen = useChosenPlatform(setup.platform);
  const platform = setup.platformFixed && setup.platform ? setup.platform : chosen;
  const appearance = useAppearance();
  const zoom = useZoom();
  const navigate = useNavigate();

  /** 拖过、选过的大小。画板一样大的几屏当成同一个窗口：在里面换页，窗口不会自己变 */
  const [own, setOwn] = useState<{ board: Size; size: Size }>();
  const board: Size = { width: setup.width, height: setup.height };
  const size = own && setup.resizable && sameSize(own.board, board) ? own.size : board;
  const resize = (next: Size) => setOwn({ board, size: next });
  const full = setup.resizable && isFullScreen(size);

  const area = useRef<HTMLDivElement>(null);
  const room = useRoom(area);
  const fit = Math.min(1, room.width / size.width, room.height / size.height);
  /** 拖的时候缩放先不变，不然窗口越拉越小，边也不跟着光标 */
  const [dragScale, setDragScale] = useState<number>();
  const scale = dragScale ?? (zoom === "fit" ? fit : 1);

  return (
    <div className="flex h-dvh flex-col">
      <header
        // 点这里的开关，焦点留在窗口里，不然一换大小窗口就变成没有焦点的样子
        onMouseDown={(event) => event.preventDefault()}
        className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-ui-border-default bg-ui-bg-surface ground-ui-surface px-4 py-1.5 text-ui-sm"
      >
        <Link to="/layouts" className={plainLink}>
          <ArrowLeft size={16} />
          目录
        </Link>
        <div className="flex items-center gap-1">
          <Step to={neighbor(name, -1)} label="上一屏">
            <ChevronLeft size={16} />
          </Step>
          <h1 className="min-w-32 text-center text-ui-md font-ui-semibold">{name}</h1>
          <Step to={neighbor(name, 1)} label="下一屏">
            <ChevronRight size={16} />
          </Step>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-ui-text-secondary tabular-nums">
            {sizeText(size)}
            {scale < 1 && `，缩到 ${Math.round(scale * 100)}%`}
          </span>
          {setup.resizable && (
            <Choice
              label="窗口大小"
              options={PRESETS}
              value={PRESETS.find((preset) => sameSize(preset.size, size))?.value}
              onValueChange={(value) => {
                const preset = PRESETS.find((one) => one.value === value);
                if (preset) resize(preset.size);
              }}
            />
          )}
          <Choice label="缩放" options={ZOOMS} value={zoom} onValueChange={setZoom} />
          <Choice
            label="平台"
            options={PLATFORMS}
            value={platform}
            disabled={setup.platformFixed}
            onValueChange={setPlatform}
          />
          <Choice
            label="深浅色"
            options={APPEARANCES}
            value={appearance}
            onValueChange={setAppearance}
          />
          <Link to="/layout/$name" params={{ name }} className={plainLink}>
            <Maximize2 size={16} />
            铺满
          </Link>
        </div>
      </header>
      {/* 点空白处，窗口就失去焦点，正好用来看没有焦点的样子 */}
      <div
        ref={area}
        className={cx(
          "min-h-0 flex-1 overflow-auto",
          // 桌面背景自己就是这个底色，换一个才看得出边
          setup.desktop ? "bg-ui-bg-page" : "bg-ui-bg-sunken",
        )}
      >
        <div
          className="flex min-h-full w-max min-w-full items-center justify-center"
          style={{ padding: PADDING }}
        >
          <WindowView
            name={name}
            size={size}
            platform={platform}
            look={setup.desktop ? "desktop" : full ? "full" : platform}
            scale={scale}
            inactive={setup.inactive}
            untouchable={dragScale !== undefined}
            onScreen={(next) => {
              if (next !== name)
                void navigate({ to: "/window/$name", params: { name: next }, replace: true });
            }}
          >
            {setup.resizable && (
              <ResizeEdges
                area={area}
                padding={PADDING}
                size={size}
                scale={scale}
                onResize={resize}
                onDraggingChange={(dragging) => setDragScale(dragging ? scale : undefined)}
              />
            )}
          </WindowView>
        </div>
      </div>
    </div>
  );
}
