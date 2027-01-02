import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { Environment, useDisabled } from "../common/environment";
import { cx } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { withClasses } from "../parts/classes";

export type CardClassNames = {
  /** 放内容的那一块：四周的留白、几样之间的间隔 */
  content?: string;
  /** 最下面的一行：最小高、间隔 */
  footer?: string;
  /** 圆角 */
  shape?: string;
  /** 底色、影子 */
  background?: string;
};

export type CardProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: CardClassNames;
  /** 卡片的上边，铺到卡片的三条边，被圆角裁切，例如一张图。高度由放进来的自己定 */
  header?: ReactNode;
  /** 主体，从上往下排，间隔 4 */
  children: ReactNode;
  /** 最下面的一行，从左往右排，最矮 24。有 actions 时右边给它让出位置 */
  footer?: ReactNode;
  /** 右下角的操作，例如一个 sm 的 IconButton。和卡片并列，不在可点的那一块里面 */
  actions?: ReactNode;
  /** 点整张卡片时调用。不传就只是一块面板，里面可以放按钮这些能点的 */
  onPress?: () => void;
  /** 选中：描一圈边 */
  selected?: boolean;
  /** 不能点。里面带 tone 的文字自己变淡，带 disabled 的控件跟着禁用；图片、标签这类只是标注的不变 */
  disabled?: boolean;
  /** 只用来排布，例如 flex-1 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 卡片 Card：一块白色的圆角面板，上边、主体、底下一行和右下角的操作都自己放。整张卡片是一个点击目标。
 * 里面的输入框、筛选标签、列表分组知道自己在白色上，会换成凹陷底色
 */
export function Card({
  header,
  children,
  footer,
  actions,
  onPress,
  selected = false,
  disabled: wantsDisabled,
  className,
  classNames,
  testID,
}: CardProps) {
  const disabled = useDisabled(wantsDisabled);
  // 卡片常当列表里的一条用，外面可能包着左滑操作：横着划过不算点击
  const { props, swept } = usePressable({
    onPress,
    disabled,
    cancelOnSwipe: true,
  });
  const shape = withClasses("rounded-ui-2xl", classNames?.shape);

  const content = (pressed: boolean) => (
    // 同一排里被更高的卡片拉高时，里面跟着撑满：按下的底色和选中的描边才盖得住整张卡片
    <View className={cx("grow overflow-hidden", shape)}>
      <PressLayer pressed={pressed} />
      <Environment surface="surface" pressed={pressed} disabled={disabled}>
        {header}
        <View
          className={withClasses(
            cx("grow gap-1 px-4 pb-4", header === undefined ? "pt-4" : "pt-3"),
            classNames?.content,
          )}
        >
          {children}
          {(footer !== undefined || actions !== undefined) && (
            // 右边给右下角的操作让出位置：32 的控件露出 20 的图标，再隔开 8。卡片被拉高时这一行贴着下边
            <View
              className={withClasses(
                cx(
                  "mt-auto min-h-6 flex-row items-center gap-2 pt-1",
                  actions !== undefined && "pr-7",
                ),
                classNames?.footer,
              )}
            >
              {footer}
            </View>
          )}
        </View>
      </Environment>
      {/* 描边画在最上面，盖住上边那张图的边 */}
      <View
        pointerEvents="none"
        className={cx(
          "absolute inset-0 border-2 border-ui-border-selected transition-opacity duration-100",
          shape,
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </View>
  );

  return (
    // 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉
    <View
      className={withClasses(
        withClasses(cx("bg-ui-bg-surface shadow-ui-sm", shape), classNames?.background),
        className,
      )}
    >
      {onPress ? (
        <Pressable {...props} testID={testID} className="grow">
          {({ pressed }) => content(pressed && !swept)}
        </Pressable>
      ) : (
        <View testID={testID} className="grow">
          {content(false)}
        </View>
      )}
      {actions !== undefined && (
        // 32 的控件离右边和下边各 10，里面 20 的图标正好离边 16，和内容的留白对齐
        <View className="absolute bottom-2.5 right-2.5 flex-row">
          <Environment surface="surface" disabled={disabled}>
            {actions}
          </Environment>
        </View>
      )}
    </View>
  );
}
