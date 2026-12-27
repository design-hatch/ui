"use client";

import { Field } from "@base-ui/react/field";
import { useRender } from "@base-ui/react/use-render";
import { type ReactElement, type ReactNode, useContext } from "react";
import { InFormItem } from "@/components/ui/parts/form-item-context";

type ChoiceItemProps = {
  /** 外面套的标签，例如 <label className="flex" /> */
  render: ReactElement;
  children: ReactNode;
};

/**
 * 一组选项里的一项。放在表单项里时，用 Field.Item 把每一项隔开：
 * 不隔开的话，读屏会把每一项都念成整组的标签，点整组的标签还会选中第一项
 */
export function ChoiceItem({ render, children }: ChoiceItemProps) {
  const inside = useContext(InFormItem);
  return inside ? (
    <Field.Item render={render}>{children}</Field.Item>
  ) : (
    <Plain render={render}>{children}</Plain>
  );
}

const Plain = ({ render, children }: ChoiceItemProps) => useRender({ render, props: { children } });
