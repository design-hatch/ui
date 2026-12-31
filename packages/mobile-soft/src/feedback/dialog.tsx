import { useAnnounce } from "@ui/base-native/announce";
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { Button } from "../basic/button";
import { Popup } from "../common/popup";
import { Text } from "../common/text";
import { withClasses } from "../parts/classes";

type DialogAction = {
  /** 写具体动作，例如“删除”，不写“确定” */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export type DialogClassNames = {
  /** 整块面板：底色、圆角、宽度 */
  panel?: string;
  title?: string;
  /** 标题下面的一段话 */
  message?: string;
  /** 面板里放内容的那一块：四周的留白，和按钮那一行之间的间隔 */
  content?: string;
  /** 放按钮的那一行 */
  actions?: string;
};

export type DialogProps = {
  classNames?: DialogClassNames;
  visible: boolean;
  /**
   * 完全收起以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上没收完它们弹不出来。
   * 接着弹别的浮层不用等；没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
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
  /** 没做成的原因，写在按钮上面，例如“没有删除成功，请再试一次”。对话框开着时轻提示会被盖住，不要用它说 */
  error?: string;
  testID?: string;
};

/**
 * 对话框 Dialog：点遮罩不关闭。
 * 要叠在一个开着的弹层上面，就写在那个弹层里面；写在外面的话，iOS 上要等弹层收完才出现
 */
export function Dialog({
  visible,
  onClosed,
  title,
  message,
  primary,
  secondary,
  danger = false,
  stacked = false,
  onRequestClose,
  children,
  error,
  classNames,
  testID,
}: DialogProps) {
  const busy = primary.loading === true;

  const primaryButton = (
    <Button
      key="primary"
      label={primary.label}
      onPress={primary.onPress}
      variant={danger ? "danger-solid" : "primary"}
      status={busy ? "loading" : "idle"}
      disabled={primary.disabled}
      tight={!stacked}
      className={stacked ? undefined : "flex-1"}
      testID={testID && `${testID}-primary`}
    />
  );
  const secondaryButton = secondary && (
    <Button
      key="secondary"
      label={secondary.label}
      onPress={secondary.onPress}
      variant={stacked ? "ghost" : "secondary"}
      disabled={secondary.disabled || busy}
      tight={!stacked}
      className={stacked ? undefined : "flex-1"}
      testID={testID && `${testID}-secondary`}
    />
  );

  return (
    <Popup
      visible={visible}
      onBack={busy ? undefined : (onRequestClose ?? secondary?.onPress)}
      onClosed={onClosed}
      avoidKeyboard
      className={classNames?.panel}
      testID={testID}
    >
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerClassName={withClasses("gap-5 px-5 pb-5 pt-6", classNames?.content)}
      >
        <View className={children ? "gap-4" : "gap-2"}>
          <Text
            accessibilityRole="header"
            className={withClasses(
              "text-center text-soft-xl font-soft-semibold text-soft-text-primary",
              classNames?.title,
            )}
          >
            {title}
          </Text>
          {message && (
            <Text
              className={withClasses(
                "text-center text-soft-md text-soft-text-secondary",
                classNames?.message,
              )}
            >
              {message}
            </Text>
          )}
          {children}
          {error !== undefined && <DialogError text={error} />}
        </View>
        <View className={withClasses(stacked ? "gap-2" : "flex-row gap-3", classNames?.actions)}>
          {stacked ? [primaryButton, secondaryButton] : [secondaryButton, primaryButton]}
        </View>
      </ScrollView>
    </Popup>
  );
}

function DialogError({ text }: { text: string }) {
  useAnnounce(text);
  return <Text className="text-center text-soft-md text-soft-error-text">{text}</Text>;
}
