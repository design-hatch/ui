import { cx, layer } from "@/components/ui/lib";

/** 放在哪种底上：page 是页面底色，panel 是白色面板、卡片和对话框 */
export type Surface = "page" | "panel";

/** 聚焦时描边加粗。输入框点进去就有，按钮只在用键盘时有 */
const FOCUS = {
  /** 外框里面有一个输入框 */
  inside:
    "has-[:is(input,textarea):focus]:inset-ring-2 has-[:is(input,textarea):focus]:inset-ring-ui-border-focus",
  /** 外框自己就是输入框 */
  self: "outline-none focus:inset-ring-2 focus:inset-ring-ui-border-focus",
  /** 外框是一个按钮，点开一个面板 */
  trigger:
    "outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ui-border-focus data-popup-open:inset-ring-2 data-popup-open:inset-ring-ui-border-focus",
} as const;

/** 白色面板上，平时是凹陷色，聚焦时变白 */
const FOCUS_WHITE = {
  inside:
    "has-[:is(input,textarea):focus]:bg-ui-bg-surface has-[:is(input,textarea):focus]:after:bg-transparent",
  self: "focus:bg-ui-bg-surface",
  trigger:
    "focus-visible:bg-ui-bg-surface focus-visible:after:bg-transparent data-popup-open:bg-ui-bg-surface data-popup-open:after:bg-transparent",
} as const;

type FieldLook = {
  on?: Surface;
  error?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** 下拉选择还没有选，字用占位文字的颜色 */
  empty?: boolean;
  focus?: keyof typeof FOCUS;
};

/** 输入框、选择框共用的外框：底色、描边和影子。圆角、高度和留白由各组件给。描边用 inset-ring，不占位置 */
export function fieldBox({
  on = "page",
  error = false,
  disabled = false,
  readOnly = false,
  empty = false,
  focus = "inside",
}: FieldLook) {
  if (disabled) return "relative bg-ui-bg-disabled text-ui-text-disabled";
  const page = on === "page";
  return cx(
    "transition-[background-color,box-shadow] duration-ui-fast",
    // 占位文字：白色面板上的底色深一点，字也跟着深一点
    !empty ? "text-ui-text-primary" : page ? "text-ui-text-tertiary" : "text-ui-text-secondary",
    readOnly
      ? cx("relative", page ? "bg-ui-bg-sunken" : "inset-ring inset-ring-ui-border-default")
      : page
        ? cx(
            "relative bg-ui-bg-surface shadow-ui-sm",
            !error && "hover:inset-ring hover:inset-ring-ui-border-default",
          )
        : cx("bg-ui-bg-sunken", layer, "hover:after:bg-ui-bg-hover", FOCUS_WHITE[focus]),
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
    on === "page" ? "placeholder:text-ui-text-tertiary" : "placeholder:text-ui-text-secondary",
    "disabled:placeholder:text-ui-text-disabled",
  );

/** 外框里的图标 */
export const fieldIcon = (disabled = false) =>
  disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";
