"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { PageState } from "@/components/ui/page-state";
import { SelectField, type SelectOption } from "@/components/ui/select-field";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { Consent } from "./blocks/consent";
import { checkContact, type ContactData, MESSAGE_MAX } from "./contact-check";
import { type SubmitForm, useForm } from "./use-form";

export type ContactFormProps = {
  sizes: readonly SelectOption<string>[];
  privacyHref: string;
  /** 多久会回复，发出去以后显示，例如“一个工作日内” */
  replyTime: string;
  onSend: SubmitForm<ContactData>;
};

/** 联系表单。发出去以后换成一句确认 */
export function ContactForm({ sizes, privacyHref, replyTime, onSend }: ContactFormProps) {
  /** 发出去以后，会回信到哪里 */
  const [sentTo, setSentTo] = useState("");
  const { failure, form, field, consent, button } = useForm<ContactData>({
    read: (values, text) => ({
      name: text("name"),
      email: text("email"),
      size: text("size"),
      message: text("message"),
      agreed: values.has("agreed"),
    }),
    check: checkContact,
    onSubmit: async (data) => {
      const problem = await onSend(data);
      if (!problem) setSentTo(data.email);
      return problem;
    },
  });
  const done = useRef<HTMLDivElement>(null);
  // 表单整块没了，焦点移到确认上，读屏才会念
  useLayoutEffect(() => {
    if (sentTo) done.current?.focus();
  }, [sentTo]);

  if (sentTo)
    return (
      <div ref={done} tabIndex={-1} className="py-10 outline-none ui-tablet:py-20">
        <PageState
          type="success"
          level={2}
          title="已经收到"
          description={`我们会在${replyTime}回复到 ${sentTo}。`}
        />
      </div>
    );

  return (
    <form {...form} className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 ui-tablet:flex-row ui-tablet:gap-4">
        <TextField
          {...field("name")}
          on="panel"
          label="姓名"
          autoComplete="name"
          placeholder="怎么称呼你"
          aria-required
        />
        <TextField
          {...field("email")}
          on="panel"
          label="工作邮箱"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          aria-required
        />
      </div>
      <SelectField {...field("size")} on="panel" label="团队人数" options={sizes} aria-required />
      <TextArea
        {...field("message")}
        on="panel"
        label="留言"
        placeholder="简单说说你的需求"
        description={`不超过 ${MESSAGE_MAX} 字`}
        max={MESSAGE_MAX}
        aria-required
      />
      <Consent {...consent("agreed")}>
        我已阅读并同意{" "}
        <Link href={privacyHref} external>
          隐私政策
        </Link>
      </Consent>
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button {...button} size="xl">
        发送
      </Button>
    </form>
  );
}
