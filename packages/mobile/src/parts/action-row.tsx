import { Children, createContext, Fragment, isValidElement, type ReactNode, use } from "react";
import { View } from "react-native";

const TightContext = createContext(false);

/** 所在的位置是不是一排等宽的操作：按钮没写 tight 时按它来 */
export function useTightActions(): boolean {
  return use(TightContext);
}

/** 把写在 <>…</> 里的几样拆开，容器要一样样排的时候用 */
export function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children)
      : [child],
  );
}

export type ActionRowProps = {
  /** 里面的按钮左右留白收到 12，默认收 */
  tight?: boolean;
  /** 几个 Button，可以写在 <>…</> 里 */
  children: ReactNode;
};

/**
 * 一排等宽的操作：每样占一样宽。tight 默认打开，里面的按钮左右留白收到 12，窄的面板里加载时转圈和四个字才放得下；
 * 和屏幕一样宽的那一排关掉。只管宽度，这一排的间隔由外面那一层写
 */
export function ActionRow({ tight = true, children }: ActionRowProps) {
  return (
    <TightContext value={tight}>
      {flatten(children).map((child, index) => (
        <View
          key={isValidElement(child) && child.key !== null ? child.key : index}
          className="flex-1"
        >
          {child}
        </View>
      ))}
    </TightContext>
  );
}
