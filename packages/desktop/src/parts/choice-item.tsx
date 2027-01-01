"use client";

import { Field } from "@base-ui/react/field";
import type { ReactElement, ReactNode } from "react";

export type ChoiceItemProps = {
  /** 外面套的标签，例如 <label className="flex" /> */
  render: ReactElement;
  children: ReactNode;
};

/**
 * 复选、单选里的一项：把它和外面整组的标题隔开。
 * 不隔开的话，读屏会把每一项都念成整组的标题，点整组的标题还会选中第一项。没有放在一组里也能用
 */
export const ChoiceItem = ({ render, children }: ChoiceItemProps) => (
  // 不用 Field.Item：外面没有 Field.Root 时它会报错
  <Field.Root render={render}>{children}</Field.Root>
);
