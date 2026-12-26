"use client";

import { SubscribeField, type SubscribeFieldProps } from "@/components/ui/subscribe-field";
import { type Submit, useSubmit } from "../use-submit";
import { ActionPanel } from "./action-panel";

export type SubscribeFormProps = Pick<SubscribeFieldProps, "on"> & {
  /** 写在框下面，例如“可以随时退订” */
  description: string;
  /** 订上以后换成这一句，写清什么时候会收到 */
  success: string;
  /** 交给接口，收到的是邮箱。没订上时返回原因，写在输入框下面 */
  onSubscribe: Submit<string>;
};

/** 订阅框接上提交：成功后原地换成一句结果，没成功时填过的邮箱还在 */
export function SubscribeForm({ description, success, on, onSubscribe }: SubscribeFormProps) {
  const { status, failure, submit, clear } = useSubmit(onSubscribe);
  return (
    <SubscribeField
      on={on}
      description={description}
      error={failure}
      loading={status === "busy"}
      success={status === "done" && success}
      onValueChange={clear}
      // 脚本还没接上就提交时，邮箱不会跑到网址里
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(String(new FormData(event.currentTarget).get("email") ?? "").trim());
      }}
    />
  );
}

export type SubscribePanelProps = {
  title: string;
  /** 寄什么、多久一次 */
  description: string;
  form: Omit<SubscribeFormProps, "on">;
};

/** 订阅面板：文章列表和文章下面都是这一块 */
export const SubscribePanel = ({ title, description, form }: SubscribePanelProps) => (
  <ActionPanel title={title} description={description}>
    <div className="shrink-0 ui-tablet:w-75 ui-desktop:w-110">
      <SubscribeForm on="panel" {...form} />
    </div>
  </ActionPanel>
);
