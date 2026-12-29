import { useEffect, useRef, useState } from "react";
import { isComposing } from "@/components/ui/lib";
import type { Placed, TextLayer } from "./canvas-model";
import { textStyle } from "./canvas-layer";

/**
 * 在画布上直接改字：盖在原来的位置上，跟着一起放大缩小。点别处、按 Esc 就是写完了。
 * 底下垫一份一样的字，用它量多大
 */
export function CanvasTextEditor({
  layer,
  box,
  onDone,
}: {
  layer: TextLayer;
  box: Placed["box"];
  /** 写完了，给出新的字和它占多大 */
  onDone: (text: string, size: { width: number; height: number }) => void;
}) {
  const [text, setText] = useState(layer.text);
  const mirror = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const done = useRef(false);
  useEffect(() => input.current?.select(), []);
  const finish = () => {
    // 按 Esc 写完以后，输入框没了还会再来一次失去焦点
    if (done.current || !mirror.current) return;
    done.current = true;
    const { offsetWidth, offsetHeight } = mirror.current;
    onDone(text, { width: layer.wrap ? layer.width : offsetWidth, height: offsetHeight });
  };
  // 居中、靠右的字，变宽时从那一边长出来
  const shift = { start: "0%", center: "-50%", end: "-100%" }[layer.wrap ? "start" : layer.align];
  const at = { start: 0, center: box.width / 2, end: box.width }[
    layer.wrap ? "start" : layer.align
  ];
  return (
    <div
      className="absolute"
      style={{
        ...textStyle(layer),
        left: box.x + at,
        top: box.y,
        translate: shift,
        width: layer.wrap ? box.width : "max-content",
      }}
    >
      <div ref={mirror} aria-hidden className="invisible min-w-1">
        {/* 最后是换行时，也要占一行 */}
        {`${text}\u200B`}
      </div>
      <textarea
        ref={input}
        autoFocus
        aria-label={`${layer.name}的文字`}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          // 切到别的应用时光标其实还在，回来接着写
          if (document.hasFocus()) finish();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || isComposing(event)) return;
          event.preventDefault();
          event.stopPropagation();
          finish();
        }}
        // 多出来的 1 是给最后面的光标的
        className="absolute inset-y-0 left-0 block w-[calc(100%+1px)] resize-none overflow-hidden bg-transparent p-0 text-inherit caret-ui-border-focus outline-none select-text"
        style={{ font: "inherit", textAlign: "inherit", whiteSpace: "inherit" }}
      />
    </div>
  );
}
