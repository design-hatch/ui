import { useDropdown } from "@ui/base-native/dropdown";
import { useKept } from "@ui/base-native/kept";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { Environment } from "../common/environment";
import { motion } from "../common/motion";
import { useSides } from "../common/use-sides";
import { withClasses } from "../parts/classes";

export type FilterDropdownClassNames = {
  /** 放内容的那一块：四周的留白，几样之间的间隔（默认 4，是几行选项之间的） */
  content?: string;
  /** 固定在底部的那一行：留白和间隔 */
  footer?: string;
};

export type FilterDropdownProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: FilterDropdownClassNames;
  /** 是不是展开着，由使用方控制 */
  visible: boolean;
  /** 点遮罩、按 Android 返回键时调用 */
  onClose: () => void;
  /**
   * 面板里的内容，放什么都行，放不下时滚动：几行里选一行的放 OptionRow，点了就生效并收起；
   * 要选好几样的放几组 Chip，再传 footer。换成另一组内容时不用先收起
   */
  children: ReactNode;
  /** 固定在底部的一行，从左往右排，间隔 8，例如“重置”和“查看结果”两个 Button。点了才生效的时候用 */
  footer?: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 下拉筛选 FilterDropdown：从一条筛选条的下沿展开的面板。放在筛选条下面的内容区里、写在内容后面，
 * 会自己铺满内容区，所以点得到上面的筛选条。面板是白的，里面的筛选标签、输入框自己换成凹陷底色。
 * 展开时由页面把顶部栏和筛选条换成 bg-soft-bg-raised、去掉影子，和面板连成一块；
 * 筛选条要叠在内容区上面，例如写 z-10
 */
export function FilterDropdown({
  visible,
  onClose,
  children,
  footer,
  classNames,
  testID,
}: FilterDropdownProps) {
  const sides = useSides();
  const { mounted, root, fade, expand, content } = useDropdown({
    motion,
    visible,
    onClose,
    tallest: 0.6,
  });
  const body = useKept(visible, children);
  const bottom = useKept(visible, footer);
  if (!mounted) return null;
  const hasFooter = bottom !== undefined && bottom !== null && bottom !== false;

  return (
    <View {...root} testID={testID} className="absolute inset-0">
      <Animated.View style={[StyleSheet.absoluteFill, fade]}>
        <Pressable onPress={onClose} className="flex-1 bg-soft-bg-overlay" />
      </Animated.View>
      {/* 往上多伸 1，压在筛选条下面，接缝处不会露出细线 */}
      <Animated.View style={[{ position: "absolute", top: -1, left: 0, right: 0 }, expand]}>
        <View className="flex-1 overflow-hidden rounded-b-soft-3xl bg-soft-bg-raised">
          <View
            // 内容一开始就按完整的高度排好，靠外面这层裁掉
            onLayout={content.onLayout}
            style={{ ...sides, maxHeight: content.maxHeight }}
            className="absolute inset-x-0 top-0"
          >
            <Environment surface="surface">
              <ScrollView
                bounces={false}
                nestedScrollEnabled
                style={{ flexGrow: 0, flexShrink: 1 }}
                contentContainerClassName={withClasses(
                  hasFooter ? "gap-1 px-4 pt-2" : "gap-1 px-4 pb-4 pt-2",
                  classNames?.content,
                )}
              >
                {body}
              </ScrollView>
              {hasFooter && (
                <View className={withClasses("flex-row gap-2 px-4 pb-4 pt-6", classNames?.footer)}>
                  {bottom}
                </View>
              )}
            </Environment>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
