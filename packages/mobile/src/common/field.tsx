/*
 * 表单项的零件：标签、说明、底色和描边，还有点哪里都能输入的框。
 *
 * 组件库自己的输入框用它们拼成，应用要自己拼表单项时也用它们，样子才和组件库的输入框一致。
 */

import type { ReactNode } from "react";
import { View } from "react-native";
import { StatusIcon } from "../feedback/status-icon";
import { withClasses } from "../parts/classes";
import { cx, mergeClasses } from "./lib";
import { Text } from "./text";
import { Environment, useDisabled } from "./environment";

export { InputGroup, type InputGroupProps } from "../parts/input-group";

export type FieldPartClassNames = {
  /** 上面的标签 */
  label?: string;
  /** 下面的说明和错误文字 */
  note?: string;
};

export type FieldProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: FieldPartClassNames;
  /** 上面的标签。传文字用默认的字样，传节点原样放 */
  label: ReactNode;
  /** 内容，放什么都行，例如一组图片、几行文件加一个按钮 */
  children: ReactNode;
  /** 下面的说明；有 error 时换成错误文字 */
  helper?: string;
  /** 出错的原因，显示在内容下面，代替 helper。不传就是没出错 */
  error?: string;
  /** 说明那一行的右边，例如“2/9”。没有说明时也靠右 */
  trailing?: ReactNode;
  /** 标签和说明变淡，里面放的控件也跟着禁用 */
  disabled?: boolean;
  /** 最外层，用来排布 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 表单项 Field：标签在上，内容在中间，说明和报错在下，三样之间隔 8。里面放的不是输入框时用它，例如上传、一组选项 */
export function Field({
  label,
  children,
  helper,
  error,
  trailing,
  disabled: wantsDisabled,
  className,
  classNames,
  testID,
}: FieldProps) {
  const disabled = useDisabled(wantsDisabled);
  return (
    <View testID={testID} className={withClasses("gap-2", className)}>
      {typeof label === "string" ? (
        <Text
          className={withClasses(
            cx(
              "text-ui-md font-ui-medium",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
            ),
            classNames?.label,
          )}
        >
          {label}
        </Text>
      ) : (
        label
      )}
      <Environment disabled={disabled}>{children}</Environment>
      {(helper !== undefined || error !== undefined || trailing !== undefined) && (
        <View className="flex-row gap-2">
          <FieldNote
            helper={helper}
            error={error}
            disabled={disabled}
            className="flex-1"
            textClassName={classNames?.note}
          />
          {trailing !== undefined && (
            <View className="ml-auto">
              <Environment disabled={disabled}>{trailing}</Environment>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export type FieldNoteProps = {
  /** 说明；有 error 时换成错误文字 */
  helper?: string;
  /** 出错的原因，用错误色显示，代替 helper */
  error?: string;
  /** 文字变淡。默认不禁用 */
  disabled?: boolean;
  /** 最外层，默认左右各留 4，和框的圆角对齐 */
  className?: string;
  /** 说明和错误文字的类名 */
  textClassName?: string;
};

/** 框下面的一行：说明，出错时换成错误文字 */
export function FieldNote({
  helper,
  error,
  disabled = false,
  className = "px-1",
  textClassName,
}: FieldNoteProps) {
  const note = error ?? helper;
  if (!note) return null;
  return (
    <View className={cx("flex-row gap-1", className)}>
      {error && (
        <View className="pt-0.5">
          <StatusIcon tone="error" size={16} />
        </View>
      )}
      <Text
        className={withClasses(
          cx(
            "flex-1 text-ui-sm",
            disabled
              ? "text-ui-text-disabled"
              : error
                ? "text-ui-error-text"
                : "text-ui-text-secondary",
          ),
          textClassName,
        )}
      >
        {note}
      </Text>
    </View>
  );
}

export type FieldSurfaceProps = {
  /** 禁用：换成禁用的底色，去掉影子。默认不禁用 */
  disabled?: boolean;
  /** 只读用凹陷底色 */
  readOnly?: boolean;
  /** 放在白色面板里：改用凹陷底色，不加影子 */
  sunken?: boolean;
  /** 浮起的底色：深色下比白色面板再亮一层，框放在页面色的栏里时用 */
  raised?: boolean;
  /** 出错了。出错的那圈由 FieldOutline 画；只有使用方自己写了描边时，才在这里换成出错的 */
  error?: boolean;
  /** 圆角 */
  className?: string;
  /** 使用方写的底色、影子、描边 */
  background?: string;
};

/**
 * 框的底色、影子和平时的那圈描边，单独一层放在内容下面。
 * 描边一直写着，不能填时换成和底色一样的颜色盖住，iOS 切换状态时才不会闪。
 * 没有阴影时也要写 shadow-none：阴影类带变量，去掉它会让里面的内容重新挂载
 */
export function FieldSurface({
  disabled = false,
  readOnly = false,
  sunken = false,
  raised = false,
  error = false,
  className = "rounded-ui-xl",
  background,
}: FieldSurfaceProps) {
  const fill = disabled
    ? "border-ui-bg-disabled bg-ui-bg-disabled shadow-none"
    : readOnly
      ? "border-ui-bg-sunken bg-ui-bg-sunken shadow-none"
      : sunken
        ? "border-ui-border-strong bg-ui-bg-sunken shadow-none"
        : raised
          ? "border-ui-border-strong bg-ui-bg-raised shadow-ui-sm"
          : "border-ui-border-strong bg-ui-bg-surface shadow-ui-sm";
  const own = cx("absolute inset-0 border", fill, className);
  return (
    <View
      pointerEvents="none"
      className={
        background
          ? // 使用方自己写了描边的，出错时换成出错的那圈，不然会看到两圈
            mergeClasses(own, background, error && "border-[1.5px] border-ui-error-text")
          : own
      }
    />
  );
}

export type FieldOutlineProps = {
  /** 正在填或正在选，描边变粗、换成聚焦的颜色 */
  active: boolean;
  /** 出错了，描边换成错误色 */
  error?: boolean;
  /** 圆角，和框一致 */
  className?: string;
};

/** 描边画在框里面，变粗时内容不会跟着动。放在内容后面，圆角和框一致 */
export function FieldOutline({
  active,
  error = false,
  className = "rounded-ui-xl",
}: FieldOutlineProps) {
  // 两种描边各画一层，淡入淡出时颜色不会变脏
  const layer = (visible: boolean, border: string) => (
    <View
      pointerEvents="none"
      className={cx(
        "absolute inset-0 transition-opacity duration-100",
        visible ? "opacity-100" : "opacity-0",
        border,
        className,
      )}
    />
  );
  return (
    <>
      {layer(active && !error, "border-2 border-ui-border-focus")}
      {layer(error, "border-[1.5px] border-ui-error-text")}
    </>
  );
}
