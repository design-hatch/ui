import { type ReactNode, useState } from "react";
import { ScrollView, View } from "react-native";
import { Button } from "../basic/button";
import { mergeClasses } from "../common/lib";
import { Popup } from "../common/popup";
import { Text } from "../common/text";

type DialogAction = {
  /** 写具体动作，例如“删除”，不写“确定” */
  label: string;
  /** 点按时调用，要不要关闭由使用方决定 */
  onPress: () => void;
  /** 正在做：显示转圈，不能点。默认不是 */
  loading?: boolean;
  /** 禁用：变灰，不能点。默认不禁用 */
  disabled?: boolean;
};

export type DialogClassNames = {
  /** 整块面板：底色、描边、圆角、最大宽度 */
  panel?: string;
  /** 标题的文字 */
  title?: string;
  /** 标题下面的一段话 */
  message?: string;
  /** 面板里放内容的那一块：四周的留白，和按钮那一行之间的间隔 */
  content?: string;
  /** 放按钮的那一行 */
  actions?: string;
};

export type DialogProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /**
   * 完全收起以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上没收完它们弹不出来。
   * 接着弹别的浮层不用等；没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
  /** 对话框的标题，写要用户决定什么，例如“删除这个文件？” */
  title: string;
  /** 标题下面的一段话，说明后果 */
  message?: string;
  /** 主要按钮，一定要有 */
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
  classNames?: DialogClassNames;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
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
  classNames = {},
  testID,
}: DialogProps) {
  const busy = primary.loading === true;
  return (
    <Popup
      visible={visible}
      onBack={busy ? undefined : (onRequestClose ?? secondary?.onPress)}
      onClosed={onClosed}
      avoidKeyboard
      className={classNames.panel}
      testID={testID}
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
    </Popup>
  );
}

type DialogActionsProps = Pick<
  DialogProps,
  "primary" | "secondary" | "danger" | "stacked" | "testID"
> & {
  /** 使用方给放按钮的那一行写的类名 */
  className?: string;
};

/** 按文字定宽、靠右排；一行放不下就改成上下排，直到对话框关掉 */
function DialogActions({
  primary,
  secondary,
  danger,
  stacked: wantsStacked,
  className,
  testID,
}: DialogActionsProps) {
  const [overflowing, setOverflowing] = useState(false);
  const stacked = wantsStacked || overflowing;
  const busy = primary.loading === true;

  const primaryButton = (
    <Button
      key="primary"
      label={primary.label}
      onPress={primary.onPress}
      variant={danger ? "danger-solid" : "primary"}
      loading={busy}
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

type DialogErrorProps = {
  /** 没做成的原因 */
  text: string;
};

function DialogError({ text }: DialogErrorProps) {
  return <Text className="text-dense-md text-dense-error-text">{text}</Text>;
}
