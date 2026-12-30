import type { ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { Button } from "../basic/button";
import { IconButton } from "../basic/icon-button";
import { CloseIcon } from "../common/icons";
import { cx } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Sheet, SheetHeader } from "../common/sheet";
import { Text } from "../common/text";
import { withClasses } from "../parts/classes";

type SheetAction = {
  /** 写具体动作，例如“查看 12 个结果” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type BottomSheetClassNames = {
  /** 整块面板：底色、圆角、宽度（只能改窄） */
  panel?: string;
  /** 标题那一行 */
  header?: string;
  title?: string;
  /** 放内容的那一块：留白和间隔 */
  content?: string;
  /** 放底部按钮的那一行 */
  actions?: string;
};

export type BottomSheetProps = {
  classNames?: BottomSheetClassNames;
  visible: boolean;
  /**
   * 点关闭、点遮罩、下拉和 Android 返回键都会调用。
   * 不传就是必须选下面的一个按钮，例如请用户看隐私政策：没有关闭按钮和拖动条，点别处也不收起
   */
  onClose?: () => void;
  /**
   * 完全收起以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上没收完它们弹不出来。
   * 接着弹别的浮层不用等；没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
  title: string;
  /** 标题右边的文字操作，例如“重置”。传了就代替关闭按钮，这时下面只放一个主要按钮 */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  primary?: SheetAction;
  secondary?: Omit<SheetAction, "loading">;
  /** 内容默认带左右边距和间隔；自己控制边距时关掉，例如通栏的列表和滚轮 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  children: ReactNode;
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
  classNames,
  testID,
}: BottomSheetProps) {
  const body =
    padded || classNames?.content ? (
      <View className={withClasses(padded ? "gap-4 px-4 pb-4 pt-2" : "", classNames?.content)}>
        {children}
      </View>
    ) : (
      children
    );

  return (
    <Sheet
      visible={visible}
      onClose={() => onClose?.()}
      onClosed={onClosed}
      draggable={onClose !== undefined}
      avoidKeyboard
      className={classNames?.panel}
      testID={testID}
    >
      {(pan) => (
        <>
          <GestureDetector gesture={pan}>
            <View collapsable={false}>
              <SheetHeader
                title={title}
                handle={onClose !== undefined}
                className={classNames?.header}
                titleClassName={classNames?.title}
              >
                {action ? (
                  <TextAction {...action} />
                ) : (
                  onClose && <IconButton icon={CloseIcon} label="关闭" onPress={onClose} />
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
            <View className={withClasses("flex-row gap-3 px-4 py-3", classNames?.actions)}>
              {secondary && (
                <Button
                  variant="secondary"
                  label={secondary.label}
                  onPress={secondary.onPress}
                  disabled={secondary.disabled || primary?.loading}
                  className="flex-1"
                />
              )}
              {primary && (
                <Button
                  label={primary.label}
                  onPress={primary.onPress}
                  status={primary.loading ? "loading" : "idle"}
                  disabled={primary.disabled}
                  className="flex-1"
                />
              )}
            </View>
          )}
        </>
      )}
    </Sheet>
  );
}

/** 标题右边的文字操作：高 48，左右各留 12，比文字按钮窄，字也细一档 */
function TextAction({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="min-h-soft-control-lg items-center justify-center px-3">
          <PressLayer pressed={pressed} className="rounded-soft-full" />
          <Text
            className={cx(
              "text-soft-lg font-soft-medium",
              disabled ? "text-soft-text-disabled" : "text-soft-brand-text",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
