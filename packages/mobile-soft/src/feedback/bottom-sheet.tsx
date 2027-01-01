import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { IconButton } from "../basic/icon-button";
import { CloseIcon } from "../common/icons";
import { Sheet, SheetHeader } from "../common/sheet";
import { ActionRow } from "../parts/action-row";
import { withClasses } from "../parts/classes";

export type BottomSheetClassNames = {
  /** 整块面板：底色、圆角、宽度（只能改窄） */
  panel?: string;
  /** 标题那一行 */
  header?: string;
  /** 标题的文字 */
  title?: string;
  /** 放内容的那一块：留白和间隔 */
  content?: string;
  /** 放底部按钮的那一行 */
  actions?: string;
};

export type BottomSheetProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: BottomSheetClassNames;
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /**
   * 点关闭、点遮罩、下拉和 Android 返回键都会调用。
   * 不传就是必须选下面的一个按钮：没有关闭按钮和拖动条，点别处也不收起
   */
  onClose?: () => void;
  /**
   * 完全收起以后调用一次。要接着弹系统的相册、分享面板时放在这里：iOS 上没收完它们弹不出来。
   * 接着弹别的浮层不用等；没轮到出现就被关掉的不会调用
   */
  onClosed?: () => void;
  /** 传文字用默认的字样，传节点原样放 */
  title: ReactNode;
  /**
   * 标题右边放的东西，传了就代替关闭按钮，例如一个文字的操作：放 lg 的 TextButton，
   * className 写 min-h-soft-control-lg justify-center px-3，和关闭按钮一样高。
   * 传 null 就什么都不放
   */
  trailing?: ReactNode;
  /**
   * 固定在最下面的操作，放 Button，几个写在 <>…</> 里，从左到右就是写的顺序：次要的在前，主要的在后。
   * 弹层定它们的宽度，并排时等宽。按钮的样子、加载和禁用直接写在 Button 上
   */
  actions?: ReactNode;
  /** 内容默认带左右边距和间隔；自己控制边距时关掉，例如通栏的列表和滚轮 */
  padded?: boolean;
  /** 内容自己会滚动时关掉，例如滚轮 */
  scrollable?: boolean;
  /** 弹层的内容，放不下时在里面滚动 */
  children: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 底部弹层 BottomSheet：放补充内容或少量选项。内容超过屏幕九成高时改用新页面 */
export function BottomSheet({
  visible,
  onClose,
  onClosed,
  title,
  trailing,
  actions,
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
  const hasActions = actions !== undefined && actions !== null && actions !== false;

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
                {trailing !== undefined
                  ? trailing
                  : onClose && <IconButton icon={CloseIcon} onPress={onClose} />}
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
          {hasActions && (
            <View className={withClasses("flex-row gap-3 px-4 py-3", classNames?.actions)}>
              <ActionRow tight={false}>{actions}</ActionRow>
            </View>
          )}
        </>
      )}
    </Sheet>
  );
}
