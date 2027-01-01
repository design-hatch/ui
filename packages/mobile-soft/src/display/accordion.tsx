import { type ReactNode, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { Collapse } from "../common/collapse";
import { ExpandIcon } from "../common/icons";
import { usePressable } from "@ui/base-native/pressable";
import { useToggle } from "@ui/base-native/toggle";
import { cx, useColor } from "../common/lib";
import { ListGroup } from "../list/list";
import { move } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

export type AccordionProps = {
  /** 只用来排布，例如 mx-4 */
  className?: string;
  /** 几个 AccordionItem */
  children: ReactNode;
};

/** 折叠面板 Accordion：收起次要的内容。几个 AccordionItem 合成一张卡片，中间自动插分割线 */
export function Accordion({ className, children }: AccordionProps) {
  return <ListGroup className={className}>{children}</ListGroup>;
}

export type AccordionItemProps = {
  /** 写清里面是什么 */
  title: string;
  /** 展开后的内容：一段文字，或者其他组件 */
  children: ReactNode;
  /** 一开始就展开。之后由它自己记着，几项可以同时展开 */
  defaultExpanded?: boolean;
  /** 要由外面决定展不展开时才传，例如同时只展开一项 */
  expanded?: boolean;
  /** 每点一下调用一次，连点也不会漏 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 折叠项 AccordionItem：点标题展开或收起，放进 Accordion */
export function AccordionItem({
  title,
  children,
  defaultExpanded = false,
  expanded: controlled,
  onExpandedChange,
  disabled: wantsDisabled,
  testID,
}: AccordionItemProps) {
  const disabled = useDisabled(wantsDisabled);
  const [own, setOwn] = useState(defaultExpanded);
  const expanded = !disabled && (controlled ?? own);
  const toggle = useToggle(expanded, (next) => {
    setOwn(next);
    onExpandedChange?.(next);
  });
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const { props } = usePressable({
    disabled,
    onPress: toggle,
  });

  const turn = useSharedValue(expanded ? 1 : 0);
  useEffect(() => {
    // 和 Collapse 同步：展开用 normal，收起快一档
    turn.set(move(expanded ? 1 : 0, expanded ? "normal" : "fast"));
  }, [expanded, turn]);
  const rotate = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.get() * 180}deg` }],
  }));

  return (
    <View>
      <Pressable {...props} testID={testID}>
        {({ pressed }) => (
          <View className="min-h-soft-row flex-row items-center gap-3 px-4 py-2">
            <PressLayer pressed={pressed} />
            <Text
              className={cx(
                "flex-1 text-soft-lg",
                expanded && "font-soft-semibold",
                disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
              )}
            >
              {title}
            </Text>
            <Animated.View style={rotate}>
              <ExpandIcon size={20} color={iconColor} />
            </Animated.View>
          </View>
        )}
      </Pressable>
      <Collapse visible={expanded}>
        <View className="px-4 pb-4">
          {typeof children === "string" ? (
            <Text className="text-soft-md text-soft-text-secondary">{children}</Text>
          ) : (
            children
          )}
        </View>
      </Collapse>
    </View>
  );
}
