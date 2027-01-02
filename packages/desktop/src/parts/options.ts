import type { IconComponent } from "../common/lib.ts";

/** 选择框、组合框的一个选项 */
export type Option<Value extends string = string> = {
  value: Value;
  label: string;
  icon?: IconComponent;
  /** 跟在文字后面的补充说明，例如“默认” */
  description?: string;
  /**
   * 别的写法，几种用空格隔开，例如“重庆”写 cq chongqing。汉字的拼音首字母会自己算，多音字才要写；
   * 组合框想用全拼搜，也写在这里。选择框打字时只按第一种跳
   */
  keywords?: string;
  disabled?: boolean;
};

/** 一组选项，组和组之间有线 */
export type OptionGroup<Value extends string = string> = {
  label: string;
  options: readonly Option<Value>[];
};

export type OptionEntry<Value extends string = string> = Option<Value> | OptionGroup<Value>;

export const isOptionGroup = <Value extends string>(
  entry: OptionEntry<Value>,
): entry is OptionGroup<Value> => "options" in entry;

/** 去掉分组，排成一列 */
export const flatOptions = <Value extends string>(entries: readonly OptionEntry<Value>[]) =>
  entries.flatMap((entry): readonly Option<Value>[] =>
    isOptionGroup(entry) ? entry.options : [entry],
  );

/** 面板里滚动的那一层：最多露出 8 行半，看得出下面还有；窗口放不下时跟着变矮 */
export const optionList =
  "relative flex max-h-[min(--spacing(68),calc(var(--available-height)-8px))] flex-col overflow-y-auto overscroll-contain outline-none empty:hidden";
