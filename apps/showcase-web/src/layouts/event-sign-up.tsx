"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { EventSignUpData } from "./event-check";
import { EventSignUpDone, type EventSignUpDoneProps } from "./event-sign-up-done";
import { EventSignUpFailed } from "./event-sign-up-failed";
import { EventSignUpForm, type EventSignUpFormProps } from "./event-sign-up-form";
import type { FormErrors, SubmitForm } from "./use-form";

export type EventSignUpProps = Omit<EventSignUpFormProps, "onSubmit" | "failure"> & {
  /**
   * 交给接口。填的内容有问题时返回原因，回到表单里改；
   * 没连上、服务出错时抛出错误，换成“没有提交成功”，填过的都留着
   */
  onSend: SubmitForm<EventSignUpData>;
  done: Omit<EventSignUpDoneProps, "name" | "people">;
};

type Step =
  | { at: "form"; errors?: FormErrors<EventSignUpData>; failure?: string }
  | { at: "failed"; data: EventSignUpData }
  | { at: "done"; data: EventSignUpData };

/** H5 · 表单收集：填写、没提交成功、报名成功，在同一个地址里依次换 */
export function EventSignUp({ onSend, done, draft, errors, ...form }: EventSignUpProps) {
  const [step, setStep] = useState<Step>({ at: "form", errors });
  /** 交过的内容，返回修改时填回去 */
  const [sent, setSent] = useState<Partial<EventSignUpData> | undefined>(draft);
  // 整页换掉了，回到顶上，焦点跟着移过去，读屏才会念
  const shown = useRef(step);
  useLayoutEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [step]);

  const send = async (data: EventSignUpData) => {
    setSent(data);
    const problem = await onSend(data);
    if (!problem) setStep({ at: "done", data });
    return problem;
  };

  if (step.at === "done")
    return <EventSignUpDone {...done} name={step.data.name} people={step.data.people} />;
  if (step.at === "failed")
    return (
      <EventSignUpFailed
        onRetry={async () => {
          const problem = await send(step.data);
          if (typeof problem === "string") setStep({ at: "form", failure: problem });
          else if (problem) setStep({ at: "form", errors: problem });
        }}
        onEdit={() => setStep({ at: "form" })}
      />
    );
  return (
    <EventSignUpForm
      {...form}
      draft={sent}
      errors={step.errors}
      failure={step.failure}
      onSubmit={async (data) => {
        try {
          return await send(data);
        } catch {
          setStep({ at: "failed", data });
        }
      }}
    />
  );
}
