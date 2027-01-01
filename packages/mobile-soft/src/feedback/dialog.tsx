import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { Popup } from "../common/popup";
import { Text } from "../common/text";
import { ActionRow } from "../parts/action-row";
import { withClasses } from "../parts/classes";

export type DialogClassNames = {
  /** 整块面板：底色、圆角、宽度 */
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
  /** 按部位加类名，改局部的样子 */
  classNames?: DialogClassNames;
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /**
   * 完全收起以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上没收完它们弹不出来。
   * 接着弹别的浮层不用等；没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
  /** 传文字用默认的字样；传节点原样放 */
  title: ReactNode;
  /** 标题下面的一段话。传文字用默认的字样，传节点原样放 */
  message?: ReactNode;
  /** message 下面的内容，例如一个输入框。对话框是白的，里面的输入框自己换成凹陷底色 */
  children?: ReactNode;
  /** 没做成的原因，写在按钮上面，例如“没有删除成功，请再试一次”。对话框开着时轻提示会被盖住，不要用它说 */
  error?: string;
  /**
   * 最下面的操作，放 Button，几个写在 <>…</> 里，从左到右就是写的顺序：次要的在前，主要的在后。
   * 对话框定它们的宽度：并排时等宽，左右留白自己收窄。按钮的样子、加载和禁用直接写在 Button 上，
   * 例如主要的正在做时把次要的禁用
   */
  actions: ReactNode;
  /** 操作上下排，每个占满一行：主要的写在前面，次要的用 ghost */
  stacked?: boolean;
  /** Android 返回键。不传就不响应；正在做的时候不要传 */
  onRequestClose?: () => void;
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
  children,
  error,
  actions,
  stacked = false,
  onRequestClose,
  classNames,
  testID,
}: DialogProps) {
  return (
    <Popup
      visible={visible}
      onBack={onRequestClose}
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
          {typeof title === "string" ? (
            <Text
              className={withClasses(
                "text-center text-soft-xl font-soft-semibold text-soft-text-primary",
                classNames?.title,
              )}
            >
              {title}
            </Text>
          ) : (
            title
          )}
          {typeof message === "string"
            ? message !== "" && (
                <Text
                  className={withClasses(
                    "text-center text-soft-md text-soft-text-secondary",
                    classNames?.message,
                  )}
                >
                  {message}
                </Text>
              )
            : message}
          {children}
          {error !== undefined && <DialogError text={error} />}
        </View>
        <View className={withClasses(stacked ? "gap-2" : "flex-row gap-3", classNames?.actions)}>
          {stacked ? actions : <ActionRow>{actions}</ActionRow>}
        </View>
      </ScrollView>
    </Popup>
  );
}

type DialogErrorProps = {
  /** 没做成的原因 */
  text: string;
};

function DialogError({ text }: DialogErrorProps) {
  return <Text className="text-center text-soft-md text-soft-error-text">{text}</Text>;
}
