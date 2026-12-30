import { type ReactNode, useEffect, useState } from "react";
import { AccessibilityInfo, ScrollView, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Button } from "../basic/button";
import { mergeClasses } from "../common/lib";
import { Overlay } from "../common/overlay";
import { Text } from "../common/text";

type DialogAction = {
  /** 写具体动作，例如“删除”，不写“确定” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type DialogProps = {
  visible: boolean;
  title: string;
  message?: string;
  primary: DialogAction;
  /** 不传就是只有一个按钮 */
  secondary?: Omit<DialogAction, "loading">;
  /** 删除这类不能恢复的操作，主要按钮用实心红 */
  danger?: boolean;
  /** 按钮上下排，撑满宽度，主要按钮在上。字太长、一行放不下时会自己改成这样，不用传 */
  stacked?: boolean;
  /** Android 返回键。不传时等同次要按钮，没有次要按钮就不响应 */
  onRequestClose?: () => void;
  /** 标题下面的内容，例如 <TextField /> */
  children?: ReactNode;
  /** 没做成的原因，写在按钮上面，例如“没有删除成功，请再试一次”。对话框开着时轻提示会被盖住，不要用它说 */
  error?: string;
  /** 改局部的样子 */
  classNames?: {
    /** 整块面板：底色、描边、圆角、最大宽度 */
    panel?: string;
    title?: string;
    message?: string;
    /** 面板里放内容的那一块：四周的留白，和按钮那一行之间的间隔 */
    content?: string;
    /** 放按钮的那一行 */
    actions?: string;
  };
  testID?: string;
};

/**
 * 对话框 Dialog：点遮罩不关闭。
 * 要叠在一个开着的弹层上面，就写在那个弹层里面；写在外面的话，要等弹层收完才出现
 */
export function Dialog({
  visible,
  title,
  message,
  primary,
  secondary,
  danger = false,
  stacked = false,
  onRequestClose,
  children,
  error,
  classNames = {},
  testID,
}: DialogProps) {
  const busy = primary.loading === true;
  return (
    <Overlay
      visible={visible}
      onBack={busy ? undefined : (onRequestClose ?? secondary?.onPress)}
      avoidKeyboard
    >
      {(progress) => (
        <View
          pointerEvents="box-none"
          className="flex-1 items-center justify-center px-4 py-12"
          testID={testID}
        >
          <PopIn progress={progress}>
            <View
              className={mergeClasses(
                "w-full max-w-80 shrink rounded-dense-panel border border-dense-border-default bg-dense-bg-raised",
                classNames.panel,
              )}
            >
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                // 描边占了 1，往外让回来，留白才是从面板边上算的 20
                style={{ flexGrow: 0, margin: -1 }}
                contentContainerClassName={mergeClasses("gap-5 p-5", classNames.content)}
              >
                <View className={children ? "gap-3" : "gap-1"}>
                  <Text
                    accessibilityRole="header"
                    className={mergeClasses(
                      "font-dense-semibold text-dense-lg text-dense-text-primary",
                      classNames.title,
                    )}
                  >
                    {title}
                  </Text>
                  {message && (
                    <Text
                      className={mergeClasses(
                        "text-dense-md text-dense-text-secondary",
                        classNames.message,
                      )}
                    >
                      {message}
                    </Text>
                  )}
                  {children}
                  {error !== undefined && <DialogError text={error} />}
                </View>
                <DialogActions
                  primary={primary}
                  secondary={secondary}
                  danger={danger}
                  stacked={stacked}
                  className={classNames.actions}
                  testID={testID}
                />
              </ScrollView>
            </View>
          </PopIn>
        </View>
      )}
    </Overlay>
  );
}

/** 按文字定宽、靠右排；一行放不下就改成上下排，直到对话框关掉 */
function DialogActions({
  primary,
  secondary,
  danger,
  stacked: wantsStacked,
  className,
  testID,
}: Pick<DialogProps, "primary" | "secondary" | "danger" | "stacked" | "testID"> & {
  className?: string;
}) {
  const [overflowing, setOverflowing] = useState(false);
  const stacked = wantsStacked || overflowing;
  const busy = primary.loading === true;

  const primaryButton = (
    <Button
      key="primary"
      label={primary.label}
      onPress={primary.onPress}
      variant={danger ? "danger-solid" : "primary"}
      status={busy ? "loading" : "idle"}
      disabled={primary.disabled}
      testID={testID && `${testID}-primary`}
    />
  );
  const secondaryButton = secondary && (
    <View
      key="secondary"
      // 靠右排，放不下时最左边的会超出去，x 变成负数
      onLayout={({ nativeEvent }) => {
        if (!stacked && nativeEvent.layout.x < 0) setOverflowing(true);
      }}
    >
      <Button
        label={secondary.label}
        onPress={secondary.onPress}
        variant="secondary"
        disabled={secondary.disabled || busy}
        testID={testID && `${testID}-secondary`}
      />
    </View>
  );
  return (
    <View className={mergeClasses("gap-2", !stacked && "flex-row justify-end", className)}>
      {stacked ? [primaryButton, secondaryButton] : [secondaryButton, primaryButton]}
    </View>
  );
}

/** 淡入，同时从 95% 放大；离开时反过来 */
function PopIn({ progress, children }: { progress: SharedValue<number>; children: ReactNode }) {
  const pop = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: 0.95 + progress.get() * 0.05 }],
  }));
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[{ width: "100%", maxHeight: "100%", alignItems: "center" }, pop]}
    >
      {children}
    </Animated.View>
  );
}

function DialogError({ text }: { text: string }) {
  // 出现时念一遍，等读屏把手头的念完再念
  useEffect(() => {
    AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });
  }, [text]);
  return <Text className="text-dense-md text-dense-error-text">{text}</Text>;
}
