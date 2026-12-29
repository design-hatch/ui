import { cx, layer } from "@/components/ui/lib";

/**
 * 放在哪种底上：page 是页面底色，panel 是白色面板、卡片和对话框。
 * auto 用在手机上直接放在页面上、平板起放进白色卡片的地方，例如登录
 */
export type Surface = "page" | "panel" | "auto";

/** 聚焦时描边加粗。输入框点进去就有，按钮只在用键盘时有 */
const FOCUS = {
  /** 外框里面有一个输入框 */
  inside: cx(
    "has-[:is(input,textarea):focus]:inset-ring-2 has-[:is(input,textarea):focus]:inset-ring-ui-border-focus",
    "forced-colors:has-[:is(input,textarea):focus]:outline-2 forced-colors:has-[:is(input,textarea):focus]:-outline-offset-2",
  ),
  /** 外框自己就是输入框 */
  self: cx(
    "outline-none focus:inset-ring-2 focus:inset-ring-ui-border-focus",
    "forced-colors:outline-solid forced-colors:focus:outline-2 forced-colors:focus:-outline-offset-2",
  ),
  /** 外框是一个按钮，点开一个面板 */
  trigger: cx(
    "outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ui-border-focus data-popup-open:inset-ring-2 data-popup-open:inset-ring-ui-border-focus",
    "forced-colors:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:-outline-offset-2 forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:-outline-offset-2",
  ),
} as const;

/** 白色面板上，平时是凹陷色，聚焦时变白 */
const FOCUS_WHITE = {
  inside:
    "has-[:is(input,textarea):focus]:bg-ui-bg-surface has-[:is(input,textarea):focus]:after:bg-transparent",
  self: "focus:bg-ui-bg-surface",
  trigger:
    "focus-visible:bg-ui-bg-surface focus-visible:after:bg-transparent data-popup-open:bg-ui-bg-surface data-popup-open:after:bg-transparent",
} as const;

type SurfaceLook = {
  rest: string;
  readOnly: string;
  /** 描边和出错时的红色描边只能有一个 */
  hoverRing?: string;
  readOnlyRing?: string;
  /** 占位文字的颜色 */
  empty: string;
};

/** 平时、只读、占位文字的样子。auto 是手机上照 page，平板起照 panel */
const SURFACES: Record<Surface, SurfaceLook> = {
  page: {
    rest: "relative bg-ui-bg-surface shadow-ui-sm",
    hoverRing: "hover:inset-ring hover:inset-ring-ui-border-default",
    readOnly: "relative bg-ui-bg-sunken",
    empty: "text-ui-text-tertiary",
  },
  panel: {
    rest: cx("bg-ui-bg-sunken", layer, "hover:after:bg-ui-bg-hover"),
    readOnly: "relative",
    readOnlyRing: "inset-ring inset-ring-ui-border-default",
    // 底色深一点，字也跟着深一点
    empty: "text-ui-text-secondary",
  },
  auto: {
    rest: cx(
      "bg-ui-bg-surface shadow-ui-sm ui-tablet:bg-ui-bg-sunken ui-tablet:shadow-none",
      layer,
      "ui-tablet:hover:after:bg-ui-bg-hover",
    ),
    // 带宽度条件的排在聚焦后面，会盖掉聚焦的描边，要自己避开
    hoverRing:
      "max-ui-tablet:not-focus-within:not-data-popup-open:hover:inset-ring max-ui-tablet:not-focus-within:not-data-popup-open:hover:inset-ring-ui-border-default",
    readOnly: "relative bg-ui-bg-sunken ui-tablet:bg-transparent",
    readOnlyRing: "ui-tablet:inset-ring ui-tablet:inset-ring-ui-border-default",
    empty: "text-ui-text-tertiary ui-tablet:text-ui-text-secondary",
  },
};

const PLACEHOLDERS: Record<Surface, string> = {
  page: "placeholder:text-ui-text-tertiary",
  panel: "placeholder:text-ui-text-secondary",
  auto: "placeholder:text-ui-text-tertiary ui-tablet:placeholder:text-ui-text-secondary",
};

type FieldLook = {
  on?: Surface;
  error?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** 下拉选择还没有选，字用占位文字的颜色 */
  empty?: boolean;
  focus?: keyof typeof FOCUS;
};

/** 高对比度下底色和影子都没了，改描一圈边，聚焦时一样加粗 */
const edge = "forced-colors:outline forced-colors:-outline-offset-1";

/** 输入框、选择框共用的外框：底色、描边和影子。圆角、高度和留白由各组件给。描边用 inset-ring，不占位置 */
export function fieldBox({
  on = "page",
  error = false,
  disabled = false,
  readOnly = false,
  empty = false,
  focus = "inside",
}: FieldLook) {
  if (disabled) return cx("relative bg-ui-bg-disabled text-ui-text-disabled", edge);
  const look = SURFACES[on];
  return cx(
    "transition-[background-color,box-shadow] duration-ui-fast",
    edge,
    empty ? look.empty : "text-ui-text-primary",
    readOnly
      ? cx(look.readOnly, !error && look.readOnlyRing)
      : cx(look.rest, !error && look.hoverRing, on !== "page" && FOCUS_WHITE[focus]),
    error && "inset-ring-[1.5px] inset-ring-ui-error-text",
    FOCUS[focus],
  );
}

/**
 * 外框里的输入框。字号不能小于 16，不然 iPhone 点进去会把整个页面放大。
 * 浏览器自动填充时会给输入框铺一块底色，和外框对不上，把它裁到只剩文字的形状
 */
export const fieldInput = (on: Surface = "page") =>
  cx(
    "min-w-0 flex-1 appearance-none bg-transparent text-ui-lg text-ellipsis caret-ui-border-focus outline-none",
    "autofill:bg-clip-text autofill:[-webkit-text-fill-color:var(--color-ui-text-primary)]",
    PLACEHOLDERS[on],
    "disabled:placeholder:text-ui-text-disabled",
  );

/** 外框里的图标 */
export const fieldIcon = (disabled = false) =>
  disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";
