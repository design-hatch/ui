"use client";

import { Field } from "@base-ui/react/field";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Slider } from "@base-ui/react/slider";
import { Check } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  channelText,
  hexToHsv,
  type Hsv,
  hsvToHex,
  isLight,
  parseColor,
} from "@/components/ui/parts/color";
import { FormItemError, InFormItem } from "@/components/ui/parts/form-item-context";
import { cx, focusOuter, isComposing } from "@/components/ui/lib";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

export type ColorPreset = {
  /** 写成 #RRGGBB */
  value: string;
  /** 读屏念的名称，例如“蓝色”。不写就念色值 */
  label?: string;
};

export type ColorPanelProps = {
  /** 写成 #RRGGBB */
  value: string;
  /** 拖动中每变一次触发一次，总是 #RRGGBB，六位大写 */
  onValueChange: (value: string) => void;
  /** 松开、按完键或选好以后才触发，用来保存 */
  onValueCommitted?: (value: string) => void;
  /** 预设色，一行 8 个。先给预设，都不合适才往下自己调 */
  presets?: readonly ColorPreset[];
  /** 读屏念的名称 */
  "aria-label"?: string;
};

const FORMATS = [
  { value: "hex", label: "HEX" },
  { value: "rgb", label: "RGB" },
] as const;
type Format = (typeof FORMATS)[number]["value"];

const FALLBACK = hsvToHex({ h: 0, s: 0, v: 0 });

/**
 * 颜色面板 ColorPanel：预设色、取色区、色相条和色值。自己没有底色和影子，表单里用 ColorField，
 * 要一直露在页面上时，外面套一层卡片
 */
export function ColorPanel({
  value,
  onValueChange,
  onValueCommitted,
  presets = [],
  "aria-label": label = "颜色",
}: ColorPanelProps) {
  const hex = parseColor(value) ?? FALLBACK;
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  // 灰色、黑色换算不出色相，所以拖到哪里另外记着；外面换了颜色才重新算
  const current = hsvToHex(hsv) === hex ? hsv : hexToHsv(hex, hsv);
  if (current !== hsv) setHsv(current);

  const pick = (next: string) => {
    if (next !== hex) onValueChange(next);
  };
  /** 刚调到的颜色，松开时用：这时外面可能还没画完 */
  const latest = useRef(hex);
  /** 调过、还没告诉外面。只是按了 Esc 这样的键就不用说 */
  const adjusted = useRef(false);
  useLayoutEffect(() => {
    latest.current = hex;
  }, [hex]);
  const adjust = (part: Partial<Hsv>) => {
    const next = { ...current, ...part };
    setHsv(next);
    latest.current = hsvToHex(next);
    adjusted.current = true;
    pick(latest.current);
  };
  const commit = () => {
    if (!adjusted.current) return;
    adjusted.current = false;
    onValueCommitted?.(latest.current);
  };
  const choose = (next: string) => {
    latest.current = next;
    adjusted.current = true;
    pick(next);
    commit();
  };

  const title = "text-ui-xs font-medium text-ui-text-secondary";
  const heading = useId();
  return (
    // 自成一组：放在表单项里时，里面的控件不抢表单项的标题，也不跟着一起变红
    <InFormItem.Provider value={false}>
      <FormItemError.Provider value={false}>
        <Field.Root
          role="group"
          aria-label={label}
          className="flex w-64 max-w-full flex-col gap-3 p-3"
        >
          {presets.length > 0 && (
            <>
              <p id={heading} className={title}>
                预设
              </p>
              <Presets labelledBy={heading} presets={presets} value={hex} onChoose={choose} />
              <p className={title}>自定义</p>
            </>
          )}
          <Area hsv={current} color={hex} onChange={adjust} onCommit={commit} />
          <Hue value={current.h} onChange={(h) => adjust({ h })} onCommit={commit} />
          <Code value={hex} onChange={pick} onCommit={choose} />
        </Field.Root>
      </FormItemError.Provider>
    </InFormItem.Provider>
  );
}

/** 色块的边：很淡的一圈，白色这样的浅色才看得出边界。高对比度下颜色照样要看得见，只把边加深 */
export const swatchEdge =
  "rounded-ui-sm inset-ring inset-ring-ui-bg-pressed forced-colors:border forced-colors:border-[CanvasText] forced-colors:forced-color-adjust-none";

type PresetsProps = {
  labelledBy: string;
  presets: readonly ColorPreset[];
  value: string;
  onChoose: (value: string) => void;
};

function Presets({ labelledBy, presets, value, onChoose }: PresetsProps) {
  return (
    <RadioGroup
      aria-labelledby={labelledBy}
      value={value}
      onValueChange={(next: string) => onChoose(next)}
      className="grid grid-cols-[repeat(8,--spacing(6))] justify-between gap-y-2"
    >
      {presets.map(({ value: own, label }) => {
        const color = parseColor(own) ?? FALLBACK;
        return (
          <Radio.Root
            key={own}
            value={color}
            aria-label={label ?? color}
            style={{ backgroundColor: color }}
            className={cx(
              "flex size-6 items-center justify-center outline-offset-2 forced-colors:outline-[color:CanvasText]",
              swatchEdge,
              focusOuter,
            )}
          >
            <Radio.Indicator
              className={
                isLight(color)
                  ? "text-ui-bg-media"
                  : "text-ui-brand-on-solid forced-colors:text-ui-text-on-media"
              }
            >
              <Check size={14} />
            </Radio.Indicator>
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}

/** 圆点的直径。圆点整个留在里面，所以两头各让出半个，渐变也从那里算起 */
const KNOB = 16;
const EDGE = `${KNOB / 2}px`;
const FAR_EDGE = `calc(100% - ${EDGE})`;
const at = (percent: number) => `calc((100% - ${KNOB}px) * ${percent / 100})`;

// 取色区和色相条的颜色是固定的，不跟着主题走
const SHADES = `linear-gradient(to top, black ${EDGE}, transparent ${FAR_EDGE}), linear-gradient(to right, white ${EDGE}, transparent ${FAR_EDGE})`;
const RAINBOW = `linear-gradient(to right, red ${EDGE}, yellow, lime, cyan, blue, magenta, red ${FAR_EDGE})`;
const pure = (hue: number) => `hsl(${hue} 100% 50%)`;

const knob =
  "size-4 rounded-ui-full shadow-ui-sm inset-ring-2 inset-ring-ui-control-knob has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus";

const clamp = (value: number) => Math.min(100, Math.max(0, value));

/** 方向键往哪边调 */
const MOVES: Record<string, { axis: "s" | "v"; by: number }> = {
  ArrowLeft: { axis: "s", by: -1 },
  ArrowRight: { axis: "s", by: 1 },
  ArrowDown: { axis: "v", by: -1 },
  ArrowUp: { axis: "v", by: 1 },
};

type AreaProps = {
  hsv: Hsv;
  color: string;
  onChange: (part: Partial<Hsv>) => void;
  onCommit: () => void;
};

/**
 * 取色区：左右是饱和度，上下是明度。圆点里放两个看不见的滑块，读屏分开念，
 * 键盘只停一次 Tab，左右键和上下键各调各的，按住 Shift 一次走 10
 */
function Area({ hsv, color, onChange, onCommit }: AreaProps) {
  const inputs = { s: useRef<HTMLInputElement>(null), v: useRef<HTMLInputElement>(null) };

  const follow = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onChange({
      s: clamp(((event.clientX - box.left - KNOB / 2) / (box.width - KNOB)) * 100),
      v: 100 - clamp(((event.clientY - box.top - KNOB / 2) / (box.height - KNOB)) * 100),
    });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    const { axis, by } = move;
    // 焦点跟着换到正在调的那个，读屏才会念它的新数值
    inputs[axis].current?.focus();
    onChange({ [axis]: clamp(Math.round(hsv[axis]) + by * (event.shiftKey ? 10 : 1)) });
  };

  return (
    <div
      role="group"
      aria-label="饱和度和明度"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        inputs.s.current?.focus({ preventScroll: true });
        follow(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
      }}
      onLostPointerCapture={onCommit}
      onKeyDown={onKeyDown}
      onKeyUp={onCommit}
      style={{ backgroundColor: pure(hsv.h), backgroundImage: SHADES }}
      className="relative h-30 cursor-crosshair touch-none rounded-ui-md select-none forced-colors:forced-color-adjust-none"
    >
      <span
        style={{ left: at(hsv.s), top: at(100 - hsv.v), backgroundColor: color }}
        className={cx("absolute", knob)}
      >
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
            className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
          />
        ))}
      </span>
    </div>
  );
}

type HueProps = {
  value: number;
  onChange: (value: number) => void;
  onCommit: () => void;
};

function Hue({ value, onChange, onCommit }: HueProps) {
  return (
    <Slider.Root
      value={value}
      onValueChange={onChange}
      onValueCommitted={onCommit}
      max={360}
      thumbAlignment="edge"
    >
      <Slider.Control className="relative flex h-3 touch-none items-center select-none before:absolute before:inset-x-0 before:-inset-y-1.5">
        <Slider.Track
          style={{ backgroundImage: RAINBOW }}
          className="h-full w-full rounded-ui-full forced-colors:forced-color-adjust-none"
        >
          <Slider.Thumb
            aria-label="色相"
            getAriaValueText={(_, now) => `${Math.round(now)} 度`}
            style={{ backgroundColor: pure(value) }}
            className={knob}
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}

type CodeProps = {
  value: string;
  onChange: (value: string) => void;
  onCommit: (value: string) => void;
};

/** 色值：边打边换颜色，写错了标红，不动原来的颜色 */
function Code({ value, onChange, onCommit }: CodeProps) {
  const hint = useId();
  const [format, setFormat] = useState<Format>("hex");
  /** 正在打的字。没在打时是 undefined，跟着颜色走 */
  const [draft, setDraft] = useState<string>();
  const [wrong, setWrong] = useState(false);
  const typed = draft === undefined ? null : parseColor(draft);

  // 在上面拖过，或者选了预设，就不留着刚才打的字
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (typed !== value) {
      setDraft(undefined);
      setWrong(false);
    }
  }

  const settle = () => {
    if (draft === undefined) return;
    if (typed) onCommit(typed);
    if (typed || draft.trim() === "") setDraft(undefined);
    else setWrong(true);
  };
  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2">
        <SelectField
          aria-label="格式"
          size="sm"
          options={FORMATS}
          value={format}
          onValueChange={(next) => {
            setFormat(next);
            setDraft(undefined);
            setWrong(false);
          }}
          className="w-20"
        />
        <TextField
          aria-label="色值"
          aria-describedby={wrong ? hint : undefined}
          size="sm"
          autoComplete="off"
          spellCheck={false}
          value={draft ?? (format === "hex" ? value : channelText(value))}
          error={wrong}
          onValueChange={(next) => {
            setDraft(next);
            setWrong(false);
            const color = parseColor(next);
            if (color) onChange(color);
          }}
          onKeyDown={(event) => {
            if (isComposing(event)) return;
            // 按 Esc 会关掉外面的浮层，写好的先算数
            if (event.key === "Escape") return settle();
            if (event.key !== "Enter") return;
            // 面板直接放在 <form> 里时，回车只确认颜色，不提交
            event.preventDefault();
            settle();
          }}
          onBlur={settle}
          className="flex-1"
        />
      </div>
      {wrong && (
        <p id={hint} role="alert" className="text-ui-xs text-ui-error-text">
          {format === "hex" ? "写 6 位色值，例如 " : "写三个 0 到 255 的数，例如 "}
          {format === "hex" ? value : channelText(value)}
        </p>
      )}
    </div>
  );
}
