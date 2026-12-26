"use client";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { Consent } from "./blocks/consent";
import { checkEventSignUp, type EventSignUpData, QUESTION_MAX } from "./event-check";
import { formatPhone, phoneDigits } from "./form-check";
import { BottomBar, H5Page } from "./h5-page";
import { type FormErrors, type SubmitForm, useForm } from "./use-form";

export type EventSignUpFormProps = {
  title: string;
  /** 什么时候、填完要多久 */
  description: string;
  privacyHref: string;
  /** 已经填过的 */
  draft?: Partial<EventSignUpData>;
  /** 打开时就写着的原因 */
  errors?: FormErrors<EventSignUpData>;
  failure?: string;
  onSubmit: SubmitForm<EventSignUpData>;
};

export function EventSignUpForm({
  title,
  description,
  privacyHref,
  draft = {},
  errors: initialErrors,
  failure: initialFailure,
  onSubmit,
}: EventSignUpFormProps) {
  const { status, failure, wrong, form, field, consent, button } = useForm<EventSignUpData>({
    read: (values, text) => ({
      name: text("name"),
      phone: phoneDigits(text("phone")),
      people: text("people"),
      question: text("question"),
      agreed: values.has("agreed"),
    }),
    check: checkEventSignUp,
    onSubmit,
    errors: initialErrors,
    failure: initialFailure,
  });
  return (
    <H5Page>
      <form {...form} className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col gap-6 px-4 pt-8 pb-4">
          <div className="flex flex-col gap-2 wrap-anywhere">
            <h1 className="text-ui-4xl leading-ui-snug font-bold">{title}</h1>
            <p className="text-ui-lg text-ui-text-secondary">{description}</p>
          </div>
          {wrong > 0 && (
            <Banner
              tone="error"
              title={`还有 ${wrong} 处没填好`}
              description="改好后再点一次提交。"
              permanent
            />
          )}
          <TextField
            {...field("name")}
            label="姓名"
            autoComplete="name"
            placeholder="怎么称呼你"
            defaultValue={draft.name}
            aria-required
          />
          <TextField
            {...field("phone")}
            label="手机号"
            // 手机上弹出拨号用的数字键盘
            type="tel"
            autoComplete="tel"
            placeholder="138 0000 0000"
            description="活动前一天发短信提醒你"
            defaultValue={draft.phone && formatPhone(draft.phone)}
            // 填完排成 138 0000 0000，方便自己核对
            onBlur={({ currentTarget: input }) => {
              input.value = formatPhone(input.value);
            }}
            aria-required
          />
          <div className="flex flex-col gap-2">
            {/* 读屏念控件自己的名称 */}
            <span aria-hidden className="text-ui-md font-semibold">
              几个人来
            </span>
            <SegmentedControl
              label="几个人来"
              name="people"
              options={[
                { value: "1", label: "我自己" },
                { value: "2", label: "带一位朋友" },
              ]}
              defaultValue={draft.people}
              disabled={status !== "idle"}
              fill
            />
          </div>
          <TextArea
            {...field("question")}
            label="想问的问题"
            placeholder="比如：你们平时怎么开会"
            description="选填，现场会挑几个来聊"
            max={QUESTION_MAX}
            defaultValue={draft.question}
          />
          <Consent {...consent("agreed")} defaultChecked={draft.agreed}>
            我已阅读并同意{" "}
            <Link href={privacyHref} external>
              隐私政策
            </Link>
          </Consent>
        </div>
        <BottomBar>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {/* 按钮一直看得见，原因也要一直看得见 */}
            {failure && <Banner tone="error" title={failure} permanent />}
            <Button {...button}>提交报名</Button>
          </div>
        </BottomBar>
      </form>
    </H5Page>
  );
}
