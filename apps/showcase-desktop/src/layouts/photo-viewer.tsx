import { ChevronLeft, ChevronRight } from "lucide-react";
import { type RefObject, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { tabStopIn } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { cx, type IconComponent } from "@/components/ui/lib";
import { useShortcuts } from "@/components/ui/use-shortcut";

export type Picture = {
  id: string;
  name: string;
  /** 不是图片的不写，中间画图标和名称 */
  src?: string;
  icon?: IconComponent;
  folder?: boolean;
  /** 小字：哪天照的、多大 */
  detail: string;
};

export type PhotoViewerProps = {
  /** 能翻到的几张，照宫格里的先后 */
  photos: readonly Picture[];
  /** 里面不都是图片时写“项” */
  unit?: "张" | "项";
  /** 现在看的是哪一张 */
  current: string;
  onCurrentChange: (id: string) => void;
  onClose: () => void;
  /** 不是图片的，看一眼以后真的打开它 */
  onOpen?: (id: string) => void;
  /** 按 ⌘⌫（Windows 是 Delete）删掉正在看的这一张，删之前会问的 */
  onDelete: () => void;
};

/** 看大图，盖住宫格。左右键换一张，空格和 Esc 回到宫格。不是图片的看一眼是什么，能接着打开 */
export function PhotoViewer({
  photos,
  unit = "张",
  current,
  onCurrentChange,
  onClose,
  onOpen,
  onDelete,
}: PhotoViewerProps) {
  const at = photos.findIndex(({ id }) => id === current);
  const photo = photos[at];
  const [before, after] = [photos[at - 1], photos[at + 1]];
  const go = (to: Picture | undefined) => to && onCurrentChange(to.id);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  useShortcuts([
    { shortcut: "left", run: () => go(before) },
    { shortcut: "right", run: () => go(after) },
    { shortcut: "esc", run: onClose },
    { shortcut: "space", run: onClose },
    { shortcut: { mac: "mod+backspace", windows: "delete" }, run: onDelete },
  ]);
  if (!photo) return null;
  const { id, name, src, icon: Icon, folder, detail } = photo;
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="group"
      aria-label={unit === "张" ? "看图" : "预览"}
      // 拖着文件时，放置区要盖在它上面
      className="absolute inset-0 z-1 flex flex-col gap-3 outline-none"
    >
      <div className="flex min-h-0 flex-1 items-center gap-3">
        <IconButton
          icon={ChevronLeft}
          label={`上一${unit}`}
          shortcut="left"
          variant="elevated"
          size="lg"
          focusableWhenDisabled
          disabled={!before}
          onClick={() => go(before)}
        />
        <div className="flex h-full min-w-0 flex-1 items-center justify-center">
          {src === undefined ? (
            <div className="flex max-w-90 min-w-0 flex-col items-center gap-4 text-center">
              {/* 放大一倍，颜色和线条的粗细还和宫格里的一样 */}
              {Icon && (
                <Icon
                  size={96}
                  className={cx(
                    "stroke-1",
                    folder ? "text-ui-brand-text" : "text-ui-text-tertiary",
                  )}
                />
              )}
              <div className="flex max-w-full flex-col gap-1">
                <p className="text-ui-lg font-semibold wrap-anywhere text-ui-text-primary select-text">
                  {name}
                </p>
                <p className="text-ui-sm text-ui-text-secondary">{detail}</p>
              </div>
              {onOpen && (
                <Button variant="secondary" onClick={() => onOpen(id)}>
                  打开
                </Button>
              )}
            </div>
          ) : (
            <img
              // 换一张时不留着上一张的画面
              key={id}
              src={src}
              alt={name}
              draggable={false}
              className="max-h-full max-w-full rounded-ui-xl object-contain shadow-ui-md"
            />
          )}
        </div>
        <IconButton
          icon={ChevronRight}
          label={`下一${unit}`}
          shortcut="right"
          variant="elevated"
          size="lg"
          focusableWhenDisabled
          disabled={!after}
          onClick={() => go(after)}
        />
      </div>
      <p
        role="status"
        className="flex min-h-6 shrink-0 items-center justify-center gap-3 text-ui-xs text-ui-text-secondary"
      >
        <span className="sr-only">{name}</span>
        <span className={cx(src === undefined && "sr-only")}>{detail}</span>
        <span>
          第 {at + 1} {unit}，共 {photos.length} {unit}
        </span>
      </p>
    </div>
  );
}

/** 不管怎么关的：大图没了，焦点没有去别处，就停到宫格里选中的那一项上 */
export function useFocusAfterViewer(open: boolean, grid: RefObject<HTMLElement | null>) {
  const before = useRef(open);
  useEffect(() => {
    if (before.current && !open && document.activeElement === document.body)
      tabStopIn(grid.current)?.focus();
    before.current = open;
  }, [open, grid]);
}
