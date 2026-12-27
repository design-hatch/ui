"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { Input } from "@base-ui/react/input";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Check } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, focusOuter } from "@/components/ui/lib";
import {
  clampPercent,
  hexToHsv,
  type Hsv,
  hsvToHex,
  isLight,
  parseColor,
  parseOpacity,
} from "@/components/ui/parts/color";
import { ErrorText } from "@/components/ui/parts/field";
import { fieldBox, fieldInput, focusFieldInput } from "@/components/ui/parts/field-box";
import { useDraft } from "@/components/ui/parts/use-draft";
import { type Point, usePointerDrag } from "@/components/ui/parts/use-pointer-drag";

export type ColorSwatch = {
  /** 写成 #RRGGBB */
  value: string;
  /** 读屏念的名称，例如“蓝色”。不写就念色值 */
  label?: string;
};

export type ColorPanelProps = {
  /** 写成 #RRGGBB。还没有颜色，或者选中的几个对象不一样时传 null */
  value: string | null;
  /** 拖动中每变一次触发一次，总是 #RRGGBB，六位大写 */
  onValueChange: (value: string) => void;
  /** 松开、按完键或选好以后才触发，用来保存、记一步撤销 */
  onValueCommitted?: (value: string) => void;
  /** 0 到 100。不传就没有不透明度那一段 */
  opacity?: number;
  onOpacityChange?: (opacity: number) => void;
  onOpacityCommitted?: (opacity: number) => void;
  /** 常用颜色，一行 8 个 */
  swatches?: readonly ColorSwatch[];
  /** full 能精确调；swatches 只有常用颜色，一行 4 个，用来快速挑 */
  type?: "full" | "swatches";
  /** 读屏念的名称 */
  "aria-label"?: string;
};

/** 还没有颜色时，从白色开始调 */
const BLANK: Hsv = { h: 0, s: 0, v: 100 };

/**
 * 色板 ColorPanel：取色区、色相、不透明度、色值和常用颜色。自己没有底色和影子，表单里用 ColorField，
 * 要一直露着时，外面套一层卡片。拖动时按 Esc 换回原来的颜色
 */
export function ColorPanel({
  value,
  onValueChange,
  onValueCommitted,
  opacity,
  onOpacityChange,
  onOpacityCommitted,
  swatches = [],
  type = "full",
  "aria-label": label = "颜色",
}: ColorPanelProps) {
  const hex = value === null ? null : parseColor(value);
  const pick = (next: string) => {
    if (next !== hex) onValueChange(next);
  };
  const full = type === "full";
  return (
    // 自成一组：放在颜色框里时，里面的控件不抢颜色框的标题，也不跟着一起变红
    <BaseField.Root
      role="group"
      aria-label={label}
      className={cx("flex flex-col p-3", full ? "w-64 max-w-full gap-3" : "w-fit")}
    >
      {full && (
        <Adjust
          hex={hex}
          onChange={pick}
          onCommit={(next) => onValueCommitted?.(next)}
          opacity={opacity === undefined ? undefined : clampPercent(Math.round(opacity))}
          onOpacityChange={(next) => onOpacityChange?.(next)}
          onOpacityCommit={(next) => onOpacityCommitted?.(next)}
        />
      )}
      {swatches.length > 0 && (
        <Swatches
          swatches={swatches}
          value={hex}
          onChoose={(next) => {
            pick(next);
            onValueCommitted?.(next);
          }}
          className={
            full ? "flex flex-wrap gap-1" : "grid grid-cols-[repeat(4,--spacing(6))] gap-2"
          }
        />
      )}
    </BaseField.Root>
  );
}

type AdjustProps = {
  hex: string | null;
  onChange: (hex: string) => void;
  onCommit: (hex: string) => void;
  opacity: number | undefined;
  onOpacityChange: (opacity: number) => void;
  onOpacityCommit: (opacity: number) => void;
};

/** 调颜色的部分。颜色和不透明度分开改、分开告诉外面 */
function Adjust({
  hex,
  onChange,
  onCommit,
  opacity,
  onOpacityChange,
  onOpacityCommit,
}: AdjustProps) {
  const [hsv, setHsv] = useState(() => (hex === null ? BLANK : hexToHsv(hex)));
  // 灰色、黑色换算不出色相，所以拖到哪里另外记着；外面换了颜色才重新算
  const current = hex === null || hsvToHex(hsv) === hex ? hsv : hexToHsv(hex, hsv);
  if (current !== hsv) setHsv(current);

  const color = usePending(hex, (next) => {
    onChange(next);
    onCommit(next);
  });
  const alpha = usePending(opacity ?? null, onOpacityCommit);
  const adjust = (part: Partial<Hsv>) => {
    const next = { ...current, ...part };
    setHsv(next);
    color.set(hsvToHex(next));
    // 还没有颜色时松开才告诉外面，不然按 Esc 换不回“未设置”
    if (hex !== null) onChange(hsvToHex(next));
  };
  const fade = (next: number) => {
    alpha.set(next);
    if (next !== opacity) onOpacityChange(next);
  };
  const cancel = (before: Hsv) => {
    color.drop();
    setHsv(before);
    if (hex !== null) onChange(hsvToHex(before));
  };

  const solid = hex ?? hsvToHex(current);
  return (
    <>
      <Area hsv={current} onChange={adjust} onCommit={color.commit} onCancel={cancel} />
      <Track
        label="色相"
        value={current.h}
        max={360}
        spoken={(now) => `${now} 度`}
        background={RAINBOW}
        onChange={(h) => adjust({ h })}
        onCommit={color.commit}
        onCancel={(h) => cancel({ ...current, h })}
      />
      {opacity !== undefined && (
        <Track
          label="不透明度"
          value={opacity}
          max={100}
          spoken={(now) => `${now}%`}
          background={`linear-gradient(to right, transparent ${EDGE}, ${solid} ${FAR_EDGE})`}
          onChange={fade}
          onCommit={alpha.commit}
          onCancel={(before) => {
            alpha.drop();
            onOpacityChange(before);
          }}
        />
      )}
      <Codes
        hex={hex}
        onChange={onChange}
        onCommit={onCommit}
        opacity={opacity}
        onOpacityChange={onOpacityChange}
        onOpacityCommit={onOpacityCommit}
      />
    </>
  );
}

/** 调过、还没告诉外面的值。只按了 Tab 这样的键就没有，松开时也不用说 */
function usePending<Value>(value: Value, onCommit: (value: NonNullable<Value>) => void) {
  const pending = useRef<NonNullable<Value>>(undefined);
  const start = useRef(value);
  useLayoutEffect(() => {
    if (pending.current === undefined) start.current = value;
  });
  return {
    set: (next: NonNullable<Value>) => {
      pending.current = next;
    },
    drop: () => {
      pending.current = undefined;
    },
    commit: () => {
      const next = pending.current;
      pending.current = undefined;
      // 拖了一圈又回到原处，不算改过
      if (next !== undefined && next !== start.current) onCommit(next);
      if (next !== undefined) start.current = next;
    },
  };
}

/** 色块的边：很淡的一圈，白色这样的浅色才看得出边界 */
export const swatchEdge =
  "rounded-ui-sm inset-ring inset-ring-ui-bg-pressed forced-color-adjust-none";

function Swatches({
  swatches,
  value,
  onChoose,
  className,
}: {
  swatches: readonly ColorSwatch[];
  value: string | null;
  onChoose: (value: string) => void;
  className: string;
}) {
  return (
    <RadioGroup
      aria-label="常用颜色"
      value={value}
      onValueChange={(next) => next !== null && onChoose(next)}
      className={className}
    >
      {swatches.map(({ value: own, label }) => {
        const color = parseColor(own);
        if (color === null) return null;
        return (
          // 一层 Field.Root 只给一个 id，不各套一层，几个控件的 id 就都一样
          <BaseField.Root key={own} className="flex">
            <Radio.Root
              value={color}
              aria-label={label ?? color}
              // 用真的按钮：放在 <fieldset disabled> 里时，浏览器会一起禁用
              nativeButton
              render={<button type="button" />}
              style={{ backgroundColor: color }}
              className={cx(
                "flex size-6 cursor-default items-center justify-center in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:opacity-40",
                swatchEdge,
                color === value
                  ? "outline-2 outline-offset-2 outline-ui-border-focus"
                  : cx("hover:inset-ring-2 hover:inset-ring-ui-bg-overlay", focusOuter),
              )}
            >
              <Radio.Indicator
                className={isLight(color) ? "text-ui-bg-media" : "text-ui-brand-on-solid"}
              >
                <Check size={16} />
              </Radio.Indicator>
            </Radio.Root>
          </BaseField.Root>
        );
      })}
    </RadioGroup>
  );
}

/** 取色点的直径。它整个留在里面，所以两头各让出半个，渐变也从那里算起 */
const KNOB = 16;
const EDGE = `${KNOB / 2}px`;
const FAR_EDGE = `calc(100% - ${EDGE})`;
const at = (percent: number) => `calc((100% - ${KNOB}px) * ${percent / 100})`;

// 取色区和色相条的颜色是固定的，不跟着主题走
const SHADES = `linear-gradient(to top, black ${EDGE}, transparent ${FAR_EDGE}), linear-gradient(to right, white ${EDGE}, transparent ${FAR_EDGE})`;
const RAINBOW = `linear-gradient(to right, red ${EDGE}, yellow, lime, cyan, blue, magenta, red ${FAR_EDGE})`;

/** 中间是空的，露出底下的颜色 */
const knob =
  "absolute size-4 rounded-ui-full shadow-ui-sm inset-ring-3 inset-ring-ui-control-knob has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus";
const surface =
  "relative cursor-default touch-none select-none forced-color-adjust-none in-[fieldset:disabled]:opacity-40";
/** 看不见的滑块，键盘和读屏用它 */
const range = "pointer-events-none absolute inset-0 m-0 size-full opacity-0";

/** 光标在这块地方的哪里，横竖都是 0 到 100，从左上角算 */
const placeOf = (box: DOMRect, { x, y }: Point) => ({
  x: clampPercent(((x - box.left - KNOB / 2) / (box.width - KNOB)) * 100),
  y: clampPercent(((y - box.top - KNOB / 2) / (box.height - KNOB)) * 100),
});

/** 按住就开始调，松开才算数，Esc 换回按下之前的 */
function useAdjust<Value>({
  value,
  input,
  onMove,
  onCommit,
  onCancel,
}: {
  value: Value;
  /** 按下时焦点给谁，接着就能用方向键微调 */
  input: RefObject<HTMLInputElement | null>;
  onMove: (place: Point) => void;
  onCommit: () => void;
  onCancel: (before: Value) => void;
}) {
  /** 正按着拖。这时松开别的键、焦点走了都不算调完，不然按 Esc 换回来以后，存下的还是半路的 */
  const dragging = useRef(false);
  const settle = () => {
    if (!dragging.current) onCommit();
  };
  const drag = usePointerDrag<{ box: DOMRect; before: Value }>({
    instant: true,
    onMove: ({ box }, point) => onMove(placeOf(box, point)),
    onDrop: ({ box }, point) => {
      dragging.current = false;
      onMove(placeOf(box, point));
      onCommit();
    },
    onCancel: ({ before }) => {
      dragging.current = false;
      onCancel(before);
    },
  });
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      // 整组禁用时（<fieldset disabled>），里面的滑块是禁用的，这块地方也不能拖
      if (event.button !== 0 || !event.isPrimary || input.current?.matches(":disabled")) return;
      input.current?.focus({ preventScroll: true });
      dragging.current = true;
      drag.press(event, { box: event.currentTarget.getBoundingClientRect(), before: value });
    },
    // 不然焦点会被浏览器拿走
    onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
    onKeyUp: settle,
    onBlur: settle,
  };
}

/** 方向键往哪边调 */
const MOVES: Record<string, { axis: "s" | "v"; by: number }> = {
  ArrowLeft: { axis: "s", by: -1 },
  ArrowRight: { axis: "s", by: 1 },
  ArrowDown: { axis: "v", by: -1 },
  ArrowUp: { axis: "v", by: 1 },
};
const stepOf = (event: KeyboardEvent) => (event.shiftKey ? 10 : 1);

/**
 * 取色区：左右是饱和度，上下是明度。取色点里放两个看不见的滑块，读屏分开念，
 * 键盘只停一次 Tab，左右键和上下键各调各的，按住 Shift 一次走 10
 */
function Area({
  hsv,
  onChange,
  onCommit,
  onCancel,
}: {
  hsv: Hsv;
  onChange: (part: Partial<Hsv>) => void;
  onCommit: () => void;
  onCancel: (before: Hsv) => void;
}) {
  const inputs = { s: useRef<HTMLInputElement>(null), v: useRef<HTMLInputElement>(null) };
  const handlers = useAdjust({
    value: hsv,
    input: inputs.s,
    onMove: ({ x, y }) => onChange({ s: x, v: 100 - y }),
    onCommit,
    onCancel,
  });
  return (
    <div
      role="group"
      aria-label="饱和度和明度"
      {...handlers}
      onKeyDown={(event) => {
        const move = MOVES[event.key];
        if (!move) return;
        event.preventDefault();
        const { axis, by } = move;
        // 焦点跟着换到正在调的那个，读屏才会念它的新数值
        inputs[axis].current?.focus();
        onChange({ [axis]: clampPercent(Math.round(hsv[axis]) + by * stepOf(event)) });
      }}
      style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)`, backgroundImage: SHADES }}
      className={cx(surface, "h-36 rounded-ui-md")}
    >
      <span style={{ left: at(hsv.s), top: at(100 - hsv.v) }} className={knob}>
        {(["s", "v"] as const).map((axis) => (
          <input
            key={axis}
            ref={inputs[axis]}
            type="range"
            min={0}
            max={100}
            value={Math.round(hsv[axis])}
            onChange={(event) => onChange({ [axis]: Number(event.target.value) })}
            tabIndex={axis === "s" ? 0 : -1}
            aria-label={axis === "s" ? "饱和度" : "明度"}
            aria-valuetext={`${Math.round(hsv[axis])}%`}
            className={range}
          />
        ))}
      </span>
    </div>
  );
}

/** 色相、不透明度的一条 */
function Track({
  label,
  value,
  max,
  spoken,
  background,
  onChange,
  onCommit,
  onCancel,
}: {
  label: string;
  value: number;
  max: number;
  /** 读屏念的数值，带单位 */
  spoken: (value: number) => string;
  background: string;
  onChange: (value: number) => void;
  onCommit: () => void;
  onCancel: (before: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const handlers = useAdjust({
    value,
    input,
    onMove: ({ x }) => onChange(Math.round((x / 100) * max)),
    onCommit,
    onCancel,
  });
  const now = Math.round(value);
  return (
    <div
      {...handlers}
      onKeyDown={(event) => {
        const by = MOVES[event.key]?.by;
        if (by === undefined) return;
        event.preventDefault();
        onChange(Math.min(max, Math.max(0, now + by * stepOf(event))));
      }}
      style={{ backgroundImage: background }}
      // 淡淡的一圈边：调白色时，不透明度那一条才看得见
      className={cx(surface, "h-4 rounded-ui-full inset-ring inset-ring-ui-bg-pressed")}
    >
      <span style={{ left: at((value / max) * 100) }} className={knob}>
        <input
          ref={input}
          type="range"
          min={0}
          max={max}
          value={now}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-label={label}
          aria-valuetext={spoken(now)}
          className={range}
        />
      </span>
    </div>
  );
}

/** 色码写到六位就马上换颜色，三位简写等离开时再认 */
export const isWholeCode = (text: string) => /^#?[\da-f]{6}$/i.test(text.normalize("NFKC").trim());
export const WRONG_CODE = "色值要写 6 位";

/** 色值和不透明度的输入框 */
function Codes({
  hex,
  onChange,
  onCommit,
  opacity,
  onOpacityChange,
  onOpacityCommit,
}: AdjustProps) {
  const hint = useId();
  const code = useDraft({
    value: hex,
    text: hex ?? "",
    read: parseColor,
    complete: isWholeCode,
    keepWrong: true,
    onChange,
    onCommit,
  });
  const alpha = useDraft({
    value: opacity ?? null,
    text: `${opacity}%`,
    read: parseOpacity,
    onChange: onOpacityChange,
    onCommit: onOpacityCommit,
  });
  const box = (error: boolean) => cx("font-ui-number", fieldBox({ size: "md", error }));
  return (
    <div>
      <div className="flex gap-2">
        <BaseField.Root onMouseDown={focusFieldInput} className={cx("flex-1", box(code.wrong))}>
          <Input
            {...code.input}
            aria-label="色值"
            aria-invalid={code.wrong || undefined}
            aria-describedby={code.wrong ? hint : undefined}
            placeholder="未设置"
            autoComplete="off"
            spellCheck={false}
            className={fieldInput()}
          />
        </BaseField.Root>
        {opacity !== undefined && (
          <BaseField.Root onMouseDown={focusFieldInput} className={cx("w-18", box(false))}>
            <Input
              {...alpha.input}
              onKeyDown={(event) => {
                alpha.input.onKeyDown(event);
                const by = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
                if (by === 0) return;
                event.preventDefault();
                const next = clampPercent(
                  (parseOpacity(alpha.input.value) ?? opacity) + by * stepOf(event),
                );
                if (next === opacity) return;
                onOpacityChange(next);
                onOpacityCommit(next);
              }}
              aria-label="不透明度"
              inputMode="numeric"
              autoComplete="off"
              className={fieldInput()}
            />
          </BaseField.Root>
        )}
      </div>
      <div aria-live="polite">
        {code.wrong && (
          <div id={hint} className="pt-1.5">
            <ErrorText>{WRONG_CODE}</ErrorText>
          </div>
        )}
      </div>
    </div>
  );
}
