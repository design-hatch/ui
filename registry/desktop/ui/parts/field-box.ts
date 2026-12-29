import type { MouseEvent } from "react";
import { cx, layer } from "@/components/ui/lib";

/** 放在哪种底上：panel 是白色的卡片、对话框、侧边栏，page 是窗口底色 */
export type Surface = "panel" | "page";

/** md 高 32，常规用；lg 高 40，单独放一行、要显眼时用 */
export type FieldSize = "md" | "lg";

const SIZES: Record<FieldSize, string> = {
  md: "min-h-8 rounded-ui-md px-3",
  lg: "min-h-10 rounded-ui-lg px-4",
};

// 描边都用 outline 画在框的里面，不占位置：粗细变了，里面的字也不会动
const ACTIVE = "bg-ui-bg-surface outline-2 -outline-offset-2 outline-ui-border-focus";

const FOCUS = {
  /** 里面有一个输入框：描边变成焦点色，底变白，悬停的那一层去掉。点进去就有，不只是用键盘时 */
  inside:
    "cursor-text has-[:is(input,textarea):focus]:bg-ui-bg-surface has-[:is(input,textarea):focus]:outline-2 has-[:is(input,textarea):focus]:-outline-offset-2 has-[:is(input,textarea):focus]:outline-ui-border-focus has-[:is(input,textarea):focus]:after:bg-transparent",
  /** 外框自己是一个按钮，点了打开一个面板，例如选择框：键盘停上来只有描边，面板打开了底才变白 */
  trigger:
    "cursor-default text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ui-border-focus data-popup-open:bg-ui-bg-surface data-popup-open:outline-2 data-popup-open:-outline-offset-2 data-popup-open:outline-ui-border-focus data-popup-open:after:bg-transparent",
} as const;

/** 外面套了 <fieldset disabled> 时，组件收不到 disabled，用它换成禁用的样子，里面的按钮也点不到 */
const FORM_OFF =
  "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:bg-ui-bg-disabled in-[fieldset:disabled]:text-ui-text-disabled in-[fieldset:disabled]:shadow-none in-[fieldset:disabled]:outline-transparent";

type FieldLook = {
  /** 高度、圆角和左右留白。不写时自己给，例如多行文本 */
  size?: FieldSize;
  on?: Surface;
  error?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** 还没有选，字用占位文字的颜色，选择框、日期框用 */
  empty?: boolean;
  focus?: keyof typeof FOCUS;
  /** 焦点不在里面的输入框上，但正在改它，样子和正在输入一样。例如正在录快捷键，或者打开了色板 */
  active?: boolean;
};

/**
 * 有框的输入控件共用的外框：横着排、上下居中，里面的间隔自己写。只想改一边的留白时，再写一个 pr-1 就行。
 * 正在改出错的内容时，描边用焦点色
 */
export function fieldBox({
  size,
  on = "panel",
  error = false,
  disabled = false,
  readOnly = false,
  empty = false,
  focus = "inside",
  active = false,
}: FieldLook) {
  const base = cx("flex min-w-0 items-center text-ui-sm", size && SIZES[size]);
  // 平时的描边看不见，Windows 高对比度去掉底色和影子以后才出现
  const plain = "outline -outline-offset-1 outline-transparent";
  if (disabled)
    return cx(base, plain, "relative cursor-default bg-ui-bg-disabled text-ui-text-disabled");
  return cx(
    base,
    "transition-[background-color,outline-color] duration-ui-fast",
    empty ? "text-ui-text-secondary" : "text-ui-text-primary",
    FOCUS[focus],
    active
      ? ACTIVE
      : error
        ? "outline-[1.5px] -outline-offset-[1.5px] outline-ui-error-text"
        : readOnly
          ? "outline -outline-offset-1 outline-ui-border-default"
          : plain,
    readOnly
      ? "relative"
      : cx(
          !active && (on === "page" ? "bg-ui-bg-surface" : "bg-ui-bg-sunken"),
          on === "page" && "shadow-ui-sm",
          layer,
          !active && "hover:after:bg-ui-bg-hover",
        ),
    FORM_OFF,
  );
}

/** 框里的图标和单位 */
export const fieldIcon = (disabled = false) =>
  cx(
    "shrink-0",
    disabled
      ? "text-ui-text-disabled"
      : "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
  );

/**
 * 框里的输入框，和外框一样高，点上下的空处也点得到。
 * 占位文字默认用深一点的，放在凹陷底上才看得清
 */
export const fieldInput = (hint: "secondary" | "tertiary" = "secondary") =>
  cx(
    "min-w-0 flex-1 appearance-none self-stretch bg-transparent text-ellipsis caret-ui-border-focus outline-none",
    // 浏览器自动填充时会铺一块底色，和外框对不上，裁到只剩文字的形状
    "autofill:bg-clip-text autofill:[-webkit-text-fill-color:var(--color-ui-text-primary)]",
    hint === "tertiary"
      ? "placeholder:text-ui-text-tertiary"
      : "placeholder:text-ui-text-secondary",
    "disabled:placeholder:text-ui-text-disabled",
  );

/** 写在外框的 onMouseDown 上：点到图标、单位和留白，也算点输入框，光标停在近的那一头。点到框里的按钮不算 */
export function focusFieldInput(event: MouseEvent<HTMLElement>) {
  const target = event.target as Element;
  // 从框里打开的浮层、菜单，React 会把事件传过来，页面上它们并不在框里
  if (!event.currentTarget.contains(target)) return;
  if (target.closest("input, textarea, button, a")) return;
  const input = event.currentTarget.querySelector<HTMLInputElement>("input, textarea");
  if (!input) return;
  event.preventDefault();
  input.focus();
  // type="email" 这几种不能指定光标在哪，读出来是 null
  if (input.selectionStart === null) return;
  const at = event.clientX < input.getBoundingClientRect().left ? 0 : input.value.length;
  input.setSelectionRange(at, at);
}
