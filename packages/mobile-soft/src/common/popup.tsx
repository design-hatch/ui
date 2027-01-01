import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { Environment } from "./environment";
import { Overlay } from "./overlay";
import { PopIn } from "./pop-in";
import { withClasses } from "../parts/classes";

export type PopupProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /** 点遮罩时调用；不传就点遮罩不关闭 */
  onDismiss?: () => void;
  /** Android 返回键，默认和 onDismiss 一样，都不传就不响应 */
  onBack?: () => void;
  /** 完全收起以后调用一次 */
  onClosed?: () => void;
  /** 里面有输入框时打开，内容会让开键盘 */
  avoidKeyboard?: boolean;
  /** 面板的类名：底色、圆角、宽度，默认最宽 311 */
  className?: string;
  /** 面板里的内容，留白自己写。内容可能超过屏幕时自己套 ScrollView */
  children: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

// 占满整行，面板在里面居中，这样宽度由面板的类名决定。空处的点按要漏到遮罩上
const FRAME: ViewStyle = { width: "100%", maxHeight: "100%", pointerEvents: "box-none" };

/** 屏幕中间弹出的面板：遮罩、淡入放大和面板的外观。对话框用它，应用自己的弹窗也可以用 */
export function Popup({ className, children, testID, ...overlay }: PopupProps) {
  return (
    <Overlay {...overlay}>
      {(progress) => (
        <View
          pointerEvents="box-none"
          className="flex-1 items-center justify-center px-4 py-12"
          testID={testID}
        >
          <PopIn progress={progress} style={FRAME}>
            <View
              className={withClasses(
                "w-full max-w-[311px] shrink self-center rounded-soft-3xl bg-soft-bg-raised shadow-soft-lg",
                className,
              )}
            >
              {/* 面板是白的，里面的输入框、筛选标签、列表分组据此换成凹陷底色 */}
              <Environment surface="surface">{children}</Environment>
            </View>
          </PopIn>
        </View>
      )}
    </Overlay>
  );
}
