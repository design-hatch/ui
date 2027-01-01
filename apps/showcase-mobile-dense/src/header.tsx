import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@ui/mobile-dense/button";
import { Text } from "@ui/mobile-dense/text";
import { useSides } from "@ui/mobile-dense/use-sides";
import { setDark, useDark } from "./theme";

/**
 * 展示应用自己的标题栏。这一套还没有顶部栏，用它的按钮、文字和变量拼：白底，下面一条细线，操作都是文字按钮。
 * 明暗在这里直接换，边换边看
 */
export function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  const { top } = useSafeAreaInsets();
  const dark = useDark();
  return (
    <View
      style={{ paddingTop: top }}
      className="border-b border-dense-border-default bg-dense-bg-surface"
    >
      <View style={useSides(8)} className="min-h-12 flex-row items-center gap-1">
        {onBack && <Button variant="ghost" size="sm" label="返回" onPress={onBack} />}
        <Title inset={!onBack}>{title}</Title>
        <Button
          variant="ghost"
          size="sm"
          label={dark ? "浅色" : "深色"}
          onPress={() => setDark(!dark)}
        />
      </View>
    </View>
  );
}

/** 没有返回时，标题和下面的内容左边对齐 */
function Title({ inset, children }: { inset: boolean; children: ReactNode }) {
  return (
    <Text
      accessibilityRole="header"
      numberOfLines={1}
      className={
        inset
          ? "flex-1 pl-2 text-dense-lg font-dense-semibold text-dense-text-primary"
          : "flex-1 text-dense-lg font-dense-semibold text-dense-text-primary"
      }
    >
      {children}
    </Text>
  );
}
