import { SwapLayer } from "@ui/base-native/swap-layer";
import {
  BottomBar,
  BottomBarItem,
  type BottomBarItemProps,
  type BottomBarProps,
} from "@ui/mobile-soft/bottom-bar";
import { Button, type ButtonProps } from "@ui/mobile-soft/button";
import { FloatingBar } from "@ui/mobile-soft/floating-bar";
import { motion } from "@ui/mobile-soft/motion";
import { Text } from "@ui/mobile-soft/text";
import { View } from "react-native";

// 这个应用里底部操作栏的几种排法，都是用组件库的 BottomBar 和 Button 拼的。
// 组件库只给一块能放东西的栏，放几个按钮、怎么排由应用定：别的应用照着改成自己要的样子

/** 和 Button 一样写，大小、宽度和左右留白由这里的排法决定 */
type Action = Omit<ButtonProps, "size" | "tight" | "className">;
/** 主要按钮在加载时，它跟着禁用 */
type SecondAction = Omit<Action, "variant" | "status">;
type Bar = Pick<BottomBarProps, "covering" | "surface" | "avoidKeyboard" | "className" | "testID">;

/** 只有一个主要按钮，占满一行 */
export function ActionBar({ primary, ...bar }: Bar & { primary: Action }) {
  return (
    <BottomBar {...bar}>
      <Button {...primary} size="xl" />
    </BottomBar>
  );
}

/** 左右两个：左边次要的窄一些，右边主要的占满剩下的 */
export function DoubleActionBar({
  primary,
  secondary,
  ...bar
}: Bar & { primary: Action; secondary: SecondAction }) {
  return (
    <BottomBar {...bar} classNames={{ box: "flex-row items-center gap-3" }}>
      <Button
        {...secondary}
        variant="elevated"
        disabled={secondary.disabled || primary.status === "loading"}
        tight
        className="max-w-28 shrink-0 grow-[1000]"
      />
      {/* 和别的东西并排的都用 tight。“没成功，点这里重试”放进一行要 198：左边宽 112，
          320 宽的手机上不够时先缩左边 */}
      <Button {...primary} tight className="shrink grow basis-[198px]" />
    </BottomBar>
  );
}

/** 上下两个：主要的在上，次要的只有文字 */
export function StackedActionBar({
  primary,
  secondary,
  ...bar
}: Bar & { primary: Action; secondary: SecondAction }) {
  return (
    <BottomBar {...bar} classNames={{ box: "gap-2" }}>
      <Button {...primary} size="xl" />
      <Button
        {...secondary}
        variant="ghost"
        disabled={secondary.disabled || primary.status === "loading"}
      />
    </BottomBar>
  );
}

/** 图标加按钮：左边最多两个带字的图标 */
export function ToolsActionBar({
  items,
  primary,
  ...bar
}: Bar & { items: readonly BottomBarItemProps[]; primary: Action }) {
  return (
    // 图标那一项比按钮高 4，上边少留 4，按钮的位置才和别的排法一样
    <BottomBar {...bar} classNames={{ box: "flex-row items-center gap-3 pt-2" }}>
      <View className="flex-row gap-1">
        {items.map((item) => (
          <BottomBarItem key={item.label} {...item} className="w-13" />
        ))}
      </View>
      <Button {...primary} tight className="flex-1" />
    </BottomBar>
  );
}

/** 说明加按钮：左边两行字，写做决定要看的信息，例如价格、名额、已选的日期 */
export function InfoActionBar({
  title,
  description,
  primary,
  ...bar
}: Bar & { title: string; description?: string; primary: Action }) {
  return (
    <BottomBar {...bar} variant="raised" classNames={{ box: "flex-row items-center gap-4" }}>
      <View className="shrink grow">
        <Text numberOfLines={1} className="text-soft-xl font-soft-semibold text-soft-text-primary">
          {title}
        </Text>
        {description !== undefined && (
          <Text numberOfLines={1} className="text-soft-xs text-soft-text-secondary">
            {description}
          </Text>
        )}
      </View>
      {/* 按钮宽 200。说明放不下时先缩按钮，缩到 128 才缩说明 */}
      <Button {...primary} tight className="w-50 min-w-32 shrink-[1000]" />
    </BottomBar>
  );
}

export type SelectConfirm = {
  /** 写明删几项，例如“删除这 3 项？” */
  title: string;
  /** 能不能恢复 */
  description?: string;
  /** 默认是实心红的确认按钮 */
  primary: Action;
  onCancel: () => void;
};

/** 批量选择：悬浮的一条，代替底部标签栏。传了 confirm 就原位换成确认，一个淡出、一个淡入，都贴着底边 */
export function SelectBar({
  items,
  confirm,
  ...bar
}: Bar & { items: readonly BottomBarItemProps[]; confirm?: SelectConfirm }) {
  return (
    <BottomBar {...bar} variant="floating">
      <View pointerEvents="box-none">
        <SwapLayer motion={motion} visible={!confirm}>
          <FloatingBar>
            {items.map((item) => (
              <BottomBarItem key={item.label} {...item} className="flex-1" />
            ))}
          </FloatingBar>
        </SwapLayer>
        <SwapLayer motion={motion} visible={confirm !== undefined}>
          {confirm && <ConfirmCard {...confirm} />}
        </SwapLayer>
      </View>
    </BottomBar>
  );
}

function ConfirmCard({ title, description, primary, onCancel }: SelectConfirm) {
  return (
    <View className="gap-3 rounded-soft-3xl bg-soft-bg-raised p-4 shadow-soft-lg">
      <View>
        <Text
          accessibilityRole="header"
          className="text-soft-lg font-soft-semibold text-soft-text-primary"
        >
          {title}
        </Text>
        {description !== undefined && (
          <Text className="text-soft-sm text-soft-text-secondary">{description}</Text>
        )}
      </View>
      <View className="flex-row gap-3">
        <Button
          variant="secondary"
          label="取消"
          onPress={onCancel}
          disabled={primary.status === "loading"}
          className="flex-1"
        />
        <Button variant="danger-solid" {...primary} className="flex-1" />
      </View>
    </View>
  );
}
