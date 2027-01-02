import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { isComposing } from "@ui/base-web/composing";
import type { Placed, TextLayer } from "./canvas-model";
import { textStyle } from "./canvas-layer";
import { useOnLeave } from "./use-on-leave";

/**
 * 在画布上直接改字：盖在原来的位置上，跟着一起放大缩小。边写边记下，点别处、按 Esc 就是写完了。
 * 底下垫一份一样的字，用它量多大
 */
export function CanvasTextEditor({
  layer,
  box,
  onWrite,
  onDone,
}: {
  layer: TextLayer;
  box: Placed["box"];
  /** 字变了，给出现在的字、占多大、从哪里开始 */
  onWrite: (text: string, place: { x: number; width: number; height: number }) => void;
  onDone: () => void;
}) {
  const [text, setText] = useState(layer.text);
  // 位置和宽度从开始改的时候算，不然每写一个字都取一次整，居中的会慢慢偏
  const [from] = useState({ x: layer.x, width: layer.width, left: box.x });
  const mirror = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const done = useRef(false);
  useEffect(() => input.current?.select(), []);
  // 居中、靠右的字，变宽时从那一边长出来
  const side = layer.wrap ? 0 : { start: 0, center: 0.5, end: 1 }[layer.align];
  useLayoutEffect(() => {
    if (!mirror.current || text === layer.text) return;
    const { offsetWidth, offsetHeight: height } = mirror.current;
    const width = layer.wrap ? from.width : offsetWidth;
    onWrite(text, { x: Math.round(from.x - side * (width - from.width)), width, height });
  });
  const finish = () => {
    // 按 Esc 写完以后，输入框没了还会再来一次失去焦点
    if (done.current) return;
    done.current = true;
    onDone();
  };
  useOnLeave(finish);
  return (
    <div
      className="absolute"
      style={{
        ...textStyle(layer),
        left: from.left + side * from.width,
        top: box.y,
        translate: `${side * -100}%`,
        width: layer.wrap ? from.width : "max-content",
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
        // 右键是文字自己的菜单，不是图层的
        onContextMenu={(event) => event.stopPropagation()}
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
