"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { AccountTitle } from "./account-page";
import { checkEmail, onlyWrong } from "./form-check";
import { type SubmitForm, useForm } from "./use-form";

type ForgotPasswordData = { email: string };

export type ForgotPasswordFormProps = {
  /** 链接多久以后就不能用了，例如“30 分钟” */
  validFor: string;
  /** 打开时就已经发到了这个邮箱 */
  sentTo?: string;
  /** 交给接口。邮箱没注册过也算成功，不透露账号在不在；只有发得太频繁这类才返回原因 */
  onSend: SubmitForm<ForgotPasswordData>;
};

/** 填邮箱，发重设密码的链接。发出去以后换成说明，可以换个邮箱再发 */
export function ForgotPasswordForm({
  validFor,
  sentTo: firstSentTo = "",
  onSend,
}: ForgotPasswordFormProps) {
  /** 发到了哪里，还没发时是空的 */
  const [sentTo, setSentTo] = useState(firstSentTo);
  const [email, setEmail] = useState(firstSentTo);
  const top = useRef<HTMLDivElement>(null);
  const shown = useRef(sentTo);
  // 整块换掉了，焦点移过去，读屏才会念
  useLayoutEffect(() => {
    if (shown.current === sentTo) return;
    shown.current = sentTo;
    top.current?.focus();
  }, [sentTo]);
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-6 outline-none">
      {sentTo ? (
        <>
          <AccountTitle
            title="链接已发送"
            description={`如果 ${sentTo} 注册过账号，几分钟内会收到重设密码的链接，${validFor}内有效。没看到的话，找一下垃圾邮件。`}
          />
          <Button size="xl" variant="secondary" onClick={() => setSentTo("")}>
            没收到，再发一次
          </Button>
        </>
      ) : (
        <>
          <AccountTitle
            title="找回密码"
            description="输入注册时用的邮箱，我们会发一个重设密码的链接。"
          />
          <EmailForm
            email={email}
            onSend={onSend}
            onSent={(address) => {
              setEmail(address);
              setSentTo(address);
            }}
          />
        </>
      )}
    </div>
  );
}

function EmailForm({
  email,
  onSend,
  onSent,
}: Pick<ForgotPasswordFormProps, "onSend"> & {
  email: string;
  onSent: (email: string) => void;
}) {
  const { ready, failure, form, field, button } = useForm<ForgotPasswordData>({
    read: (_, text) => ({ email: text("email") }),
    check: (data) => onlyWrong({ email: checkEmail(data.email) }),
    onSubmit: async (data) => {
      const problem = await onSend(data);
      if (!problem) onSent(data.email);
      return problem;
    },
  });
  return (
    <form {...form} className="flex flex-col gap-6">
      {/* 只有一个输入框，脚本接上之前按回车也会提交，邮箱就跑出去了 */}
      {!ready && <button type="submit" disabled hidden />}
      <TextField
        {...field("email")}
        on="auto"
        label="邮箱"
        type="email"
        autoComplete="username"
        placeholder="name@example.com"
        defaultValue={email}
        aria-required
      />
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button {...button} size="xl">
        发送链接
      </Button>
    </form>
  );
}
