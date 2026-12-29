import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { useShortcuts } from "@/components/ui/use-shortcut";

export type Picture = {
  id: string;
  name: string;
  src: string;
  /** 写在下面的小字：哪天照的、多大 */
  detail: string;
};

export type PhotoViewerProps = {
  /** 能翻到的几张，照宫格里的先后 */
  photos: readonly Picture[];
  /** 现在看的是哪一张 */
  current: string;
  onCurrentChange: (id: string) => void;
  onClose: () => void;
};

/** 看大图，盖住宫格。左右键换一张，空格和 Esc 回到宫格 */
export function PhotoViewer({ photos, current, onCurrentChange, onClose }: PhotoViewerProps) {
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
  ]);
  if (!photo) return null;
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="group"
      aria-label="看图"
      className="absolute inset-0 z-3 flex flex-col gap-3 outline-none"
    >
      <div className="flex min-h-0 flex-1 items-center gap-3">
        <IconButton
          icon={ChevronLeft}
          label="上一张"
          shortcut="left"
          variant="elevated"
          size="lg"
          focusableWhenDisabled
          disabled={!before}
          onClick={() => go(before)}
        />
        <div className="flex h-full min-w-0 flex-1 items-center justify-center">
          <img
            // 换一张时不留着上一张的画面
            key={photo.id}
            src={photo.src}
            alt={photo.name}
            draggable={false}
            className="max-h-full max-w-full rounded-ui-xl object-contain shadow-ui-md"
          />
        </div>
        <IconButton
          icon={ChevronRight}
          label="下一张"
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
        <span className="sr-only">{photo.name}</span>
        <span>{photo.detail}</span>
        <span>
          第 {at + 1} 张，共 {photos.length} 张
        </span>
      </p>
    </div>
  );
}
