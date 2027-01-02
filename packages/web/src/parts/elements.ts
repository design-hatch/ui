import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

/** 直接放在里面的几个组件，数组和片段都拆开，别的东西不要。第一次画就要知道里面有哪几项时用 */
export const elementsOf = <Props extends object>(children: ReactNode): ReactElement<Props>[] =>
  Children.toArray(children).flatMap((child) => {
    if (!isValidElement<Props & { children?: ReactNode }>(child)) return [];
    return child.type === Fragment ? elementsOf<Props>(child.props.children) : [child];
  });
