"use client";

import { type FormEvent, useLayoutEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { PageState } from "@/components/ui/page-state";
import { SelectField, type SelectOption } from "@/components/ui/select-field";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { Consent } from "./blocks/consent";
import { checkContact, type ContactData, type ContactErrors, MESSAGE_MAX } from "./contact-check";
import { type Submit, useReady, useSubmit } from "./use-submit";

export type ContactFormProps = {
  sizes: readonly SelectOption<string>[];
  privacyHref: string;
  /** 多久会回复，发出去以后显示，例如“一个工作日内” */
  replyTime: string;
  /** 交给接口。没发出去时返回原因，写在按钮上面 */
  onSend: Submit<ContactData>;
};

/** 联系表单：点了发送才检查，停到第一个没填好的地方；发出去以后换成一句确认 */
export function ContactForm({ sizes, privacyHref, replyTime, onSend }: ContactFormProps) {
  const ready = useReady();
  const [errors, setErrors] = useState<ContactErrors>({});
  const [email, setEmail] = useState("");
  const { status, failure, submit: send, clear } = useSubmit(onSend);
  const sending = status === "busy";
  const sent = status === "done";
  const fields = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    size: useRef<{ focus: () => void }>(null),
    message: useRef<HTMLTextAreaElement>(null),
    agreed: useRef<HTMLInputElement>(null),
  };
  const button = useRef<HTMLButtonElement>(null);
  const done = useRef<HTMLDivElement>(null);
  // 表单整块没了，焦点移到确认上，读屏才会念
  useLayoutEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  const fixed = (name: keyof ContactData) => () =>
    setErrors((all) => ({ ...all, [name]: undefined }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const data: ContactData = {
      name: text("name"),
      email: text("email"),
      size: text("size"),
      message: text("message"),
      agreed: form.has("agreed"),
    };
    const found = checkContact(data);
    setErrors(found);
    clear();
    const first = (Object.keys(found) as (keyof ContactData)[])[0];
    if (first) {
      fields[first].current?.focus();
      return;
    }
    // 在输入框里按回车也能提交，输入框马上会锁住，焦点先移到按钮上才不会丢
    button.current?.focus();
    setEmail(data.email);
    void send(data);
  };

  if (sent)
    return (
      <div ref={done} tabIndex={-1} className="py-10 outline-none ui-tablet:py-20">
        <PageState
          type="success"
          level={2}
          title="已经收到"
          description={`我们会在${replyTime}回复到 ${email}。`}
        />
      </div>
    );

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 ui-tablet:flex-row ui-tablet:gap-4">
        <TextField
          ref={fields.name}
          on="panel"
          label="姓名"
          name="name"
          autoComplete="name"
          placeholder="怎么称呼你"
          aria-required
          disabled={sending}
          error={errors.name}
          onValueChange={fixed("name")}
        />
        <TextField
          ref={fields.email}
          on="panel"
          label="工作邮箱"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          aria-required
          disabled={sending}
          error={errors.email}
          onValueChange={fixed("email")}
        />
      </div>
      <SelectField
        ref={fields.size}
        on="panel"
        label="团队人数"
        name="size"
        options={sizes}
        aria-required
        disabled={sending}
        error={errors.size}
        onValueChange={fixed("size")}
      />
      <TextArea
        ref={fields.message}
        on="panel"
        label="留言"
        name="message"
        placeholder="简单说说你的需求"
        description={`不超过 ${MESSAGE_MAX} 字`}
        max={MESSAGE_MAX}
        aria-required
        disabled={sending}
        error={errors.message}
        onValueChange={fixed("message")}
      />
      <Consent
        inputRef={fields.agreed}
        name="agreed"
        disabled={sending}
        error={errors.agreed}
        onCheckedChange={fixed("agreed")}
      >
        我已阅读并同意 <Link href={privacyHref}>隐私政策</Link>
      </Consent>
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button ref={button} type={ready ? "submit" : "button"} size="xl" loading={sending}>
        发送
      </Button>
    </form>
  );
}
