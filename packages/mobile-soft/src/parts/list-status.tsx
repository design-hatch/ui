import type { ReactNode } from "react";
import { View } from "react-native";
import { cx } from "../common/lib";
import { Text } from "../common/text";

const TONES = {
  secondary: "text-soft-text-secondary",
  tertiary: "text-soft-text-tertiary",
  brand: "text-soft-brand-text",
  success: "text-soft-success-text",
  error: "text-soft-error-text",
} as const;

export type ListStatusProps = {
  /** 大小是 20 */
  icon?: ReactNode;
  /** 这一行写的话，例如“正在加载…” */
  label: string;
  /** 文字的颜色，默认 secondary */
  tone?: keyof typeof TONES;
  /** 文字后面的操作，例如“重试” */
  children?: ReactNode;
};

/** 列表头尾的一行状态：图标加一句话，居中，高 56。下拉刷新和上拉加载共用 */
export function ListStatus({ icon, label, tone = "secondary", children }: ListStatusProps) {
  return (
    <View className="min-h-14 flex-row items-center justify-center gap-2 px-4">
      {icon}
      <Text className={cx("shrink text-soft-md", TONES[tone])}>{label}</Text>
      {children}
    </View>
  );
}
