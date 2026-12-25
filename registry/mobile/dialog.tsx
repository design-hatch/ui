import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, View } from "react-native";
import { Button } from "@/components/ui/button";
import { cx, useTextSize } from "@/components/ui/lib";
import { Text } from "@/components/ui/text";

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
  /** 按钮上下排：主要按钮在上，次要按钮只有文字 */
  stacked?: boolean;
  /** Android 返回键。不传时等同次要按钮，没有次要按钮就不响应 */
  onRequestClose?: () => void;
  /** 标题下面的内容，例如 <TextField sunken hideLabel /> */
  children?: ReactNode;
  testID?: string;
};

/** 对话框 Dialog：点遮罩不关闭 */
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
  testID,
}: DialogProps) {
  const { huge } = useTextSize();
  // 文字特大时并排放不下，改成上下排
  const vertical = stacked || huge;
  const busy = primary.loading === true;

  const primaryButton = (
    <Button
      key="primary"
      label={primary.label}
      onPress={primary.onPress}
      variant={danger ? "danger-solid" : "primary"}
      status={busy ? "loading" : "idle"}
      disabled={primary.disabled}
      className={vertical ? undefined : "flex-1"}
      testID={testID && `${testID}-primary`}
    />
  );
  const secondaryButton = secondary && (
    <Button
      key="secondary"
      label={secondary.label}
      onPress={secondary.onPress}
      variant={vertical ? "ghost" : "secondary"}
      disabled={secondary.disabled || busy}
      className={vertical ? undefined : "flex-1"}
      testID={testID && `${testID}-secondary`}
    />
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {
        if (busy) return;
        (onRequestClose ?? secondary?.onPress)?.();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View className="absolute inset-0 bg-ui-bg-overlay" />
        <View className="flex-1 items-center justify-center px-4 py-12" testID={testID}>
          <View
            accessibilityViewIsModal
            className="max-h-full w-full max-w-[311px] rounded-ui-3xl bg-ui-bg-raised shadow-ui-lg"
          >
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{
                paddingTop: 24,
                paddingHorizontal: 20,
                paddingBottom: 20,
                gap: 20,
              }}
            >
              <View className={children ? "gap-4" : "gap-2"}>
                <Text
                  accessibilityRole="header"
                  className="text-center text-ui-xl font-semibold text-ui-text-primary"
                >
                  {title}
                </Text>
                {message && (
                  <Text className="text-center text-ui-md text-ui-text-secondary">{message}</Text>
                )}
                {children}
              </View>
              <View className={cx(vertical ? "gap-2" : "flex-row gap-3")}>
                {vertical ? [primaryButton, secondaryButton] : [secondaryButton, primaryButton]}
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
