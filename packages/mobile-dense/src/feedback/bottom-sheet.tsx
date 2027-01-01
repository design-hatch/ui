import { usePressable } from "@ui/base-native/pressable";
import type { ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { Button } from "../basic/button";
import { Divider } from "../basic/divider";
import { CloseIcon } from "../common/icons";
import { mergeClasses, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Sheet, SheetHeader } from "../common/sheet";

type SheetAction = {
  /** 写具体动作，例如“查看 12 个结果” */
  label: string;
  /** 点按时调用，要不要收起由使用方决定 */
  onPress: () => void;
  /** 正在做：显示转圈，不能点。默认不是 */
  loading?: boolean;
  /** 禁用：变灰，不能点。默认不禁用 */
  disabled?: boolean;
};

export type BottomSheetClassNames = {
  /** 整块面板：底色、描边、上边两角的圆角、最大宽度 */
  panel?: string;
  /** 标题那一行 */
  header?: string;
  /** 标题的文字 */
  title?: string;
  /** 放内容的那一块：留白和间隔 */
  content?: string;
  /** 放按钮的那一行 */
  actions?: string;
};

export type BottomSheetProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /**
   * 点关闭、点遮罩、往下拖标题栏和 Android 返回键都会调用。
   * 不传就是必须选下面的一个按钮，例如请用户看隐私政策：没有关闭按钮，点别处也不收起
   */
  onClose?: () => void;
  /**
   * 完全收起以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上没收完它们弹不出来。
   * 接着弹别的浮层不用等；没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
  /** 弹层的标题 */
  title: string;
  /** 标题右边的文字操作，例如“重置”。传了就代替关闭按钮，这时下面只放一个主要按钮 */
  action?: {
    /** 写具体动作，例如“重置” */
    label: string;
    /** 点按时调用 */
    onPress: () => void;
    /** 禁用：变灰，不能点。默认不禁用 */
    disabled?: boolean;
  };
  /** 最下面的主要按钮，不传就没有 */
  primary?: SheetAction;
  /** 主要按钮左边的次要按钮，不传就没有 */
  secondary?: Omit<SheetAction, "loading">;
  /** 内容默认带 16 的边距和间隔；只放列表时关掉，条目才能左右铺满 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  /** 弹层的内容，放不下时在里面滚动 */
  children: ReactNode;
  /** 改局部的样子 */
  classNames?: BottomSheetClassNames;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 底部弹层 BottomSheet：放补充内容或少量选项。内容超过屏幕九成高时改用新页面 */
export function BottomSheet({
  visible,
  onClose,
  onClosed,
  title,
  action,
  primary,
  secondary,
  padded = true,
  scrollable = true,
  children,
  classNames = {},
  testID,
}: BottomSheetProps) {
  const body = (
    <View className={mergeClasses(padded && "gap-4 p-4", classNames.content)}>{children}</View>
  );
  return (
    <Sheet
      visible={visible}
      onClose={() => onClose?.()}
      onClosed={onClosed}
      draggable={onClose !== undefined}
      avoidKeyboard
      className={classNames.panel}
      testID={testID}
    >
      {(pan) => (
        <>
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <SheetHeader
                title={title}
                className={classNames.header}
                titleClassName={classNames.title}
              >
                {action ? (
                  <Button variant="ghost" {...action} />
                ) : (
                  onClose && <CloseButton onPress={onClose} />
                )}
              </SheetHeader>
            </View>
          </GestureDetector>
          {scrollable ? (
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              {body}
            </ScrollView>
          ) : (
            body
          )}
          {(primary || secondary) && (
            <>
              <Divider />
              <View
                className={mergeClasses("flex-row justify-end gap-2 px-4 py-3", classNames.actions)}
              >
                {secondary && (
                  <Button
                    variant="secondary"
                    label={secondary.label}
                    onPress={secondary.onPress}
                    disabled={secondary.disabled || primary?.loading}
                    className="shrink"
                  />
                )}
                {primary && (
                  <Button
                    label={primary.label}
                    onPress={primary.onPress}
                    loading={primary.loading}
                    disabled={primary.disabled}
                    className="shrink"
                  />
                )}
              </View>
            </>
          )}
        </>
      )}
    </Sheet>
  );
}

type CloseButtonProps = {
  /** 点按时关闭弹层 */
  onPress: () => void;
};

function CloseButton({ onPress }: CloseButtonProps) {
  const button = usePressable({ onPress });
  const color = useColor("text-secondary");
  return (
    <Pressable {...button.props}>
      {({ pressed }) => (
        <View className="h-12 w-12 items-center justify-center">
          <PressLayer pressed={pressed} />
          <CloseIcon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
