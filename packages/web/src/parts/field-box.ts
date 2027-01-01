import { cx, layer } from "../common/lib.ts";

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

/** 聚焦时一律是白底：白色面板上平时是凹陷的灰色，正在填的那个才看得出来 */
const FOCUS_WHITE = {
  inside:
    "has-[:is(input,textarea):focus]:bg-ui-bg-surface has-[:is(input,textarea):focus]:after:bg-transparent",
  self: "focus:bg-ui-bg-surface",
  trigger:
    "focus-visible:bg-ui-bg-surface focus-visible:after:bg-transparent data-popup-open:bg-ui-bg-surface data-popup-open:after:bg-transparent",
} as const;

type FieldLook = {
  error?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** 下拉选择还没有选，字用占位文字的颜色 */
  empty?: boolean;
  focus?: keyof typeof FOCUS;
};

/** 高对比度下底色和影子都没了，改描一圈边，聚焦时一样加粗 */
const edge = "forced-colors:outline forced-colors:-outline-offset-1";

/**
 * 输入框、选择框共用的外框：底色、描边和影子，放在哪种底上由外面的 ground-ui-* 决定。
 * 圆角、高度和留白由各组件给。描边用 inset-ring，不占位置
 */
export function fieldBox({
  error = false,
  disabled = false,
  readOnly = false,
  empty = false,
  focus = "inside",
}: FieldLook = {}) {
  if (disabled) return cx("relative bg-ui-bg-disabled text-ui-text-disabled", edge);
  return cx(
    "transition-[background-color,box-shadow] duration-ui-fast",
    edge,
    empty ? "text-(--ui-field-hint)" : "text-ui-text-primary",
    // 描边和出错时的红色描边只能有一个
    readOnly
      ? cx(
          "relative bg-(--ui-field-readonly-bg)",
          !error && "inset-ring inset-ring-(--ui-field-readonly-ring)",
        )
      : cx(
          "bg-(--ui-field-bg) shadow-(--ui-field-shadow)",
          layer,
          "hover:after:bg-(--ui-field-hover-bg)",
          !error && "hover:inset-ring hover:inset-ring-(--ui-field-hover-ring)",
          FOCUS_WHITE[focus],
        ),
    error && "inset-ring-[1.5px] inset-ring-ui-error-text",
    FOCUS[focus],
  );
}

/**
 * 外框里的输入框。字号不能小于 16，不然 iPhone 点进去会把整个页面放大。
 * 浏览器自动填充时会给输入框铺一块底色，和外框对不上，把它裁到只剩文字的形状
 */
export const fieldInput = cx(
  "min-w-0 flex-1 appearance-none bg-transparent text-ui-lg text-ellipsis caret-ui-border-focus outline-none",
  "autofill:bg-clip-text autofill:[-webkit-text-fill-color:var(--color-ui-text-primary)]",
  "placeholder:text-(--ui-field-hint) disabled:placeholder:text-ui-text-disabled",
);

/** 外框里的图标 */
export const fieldIcon = (disabled = false) =>
  disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";
