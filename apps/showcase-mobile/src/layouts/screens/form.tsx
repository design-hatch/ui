import { soon } from "../../soon";
import type { Screens } from "../names";
import { ACTIVITY, NEW_FORM, TODAY } from "../sample-data";
import { SignUpPage, type SignUpPageProps } from "../sign-up";

const FILLED = { ...NEW_FORM, phone: "13800000000", experience: "走过一两次" };

export const FORM: Screens<"表单"> = {
  "表单_分步 · 选日期": ({ onBack }) => <SignUp onBack={onBack} />,
  "表单_分步 · 填写": ({ onBack }) => (
    <SignUp onBack={onBack} initialStep={1} initialForm={{ ...FILLED, phone: "" }} />
  ),
  "表单_分步 · 确认": ({ onBack }) => <SignUp onBack={onBack} initialStep={2} />,
  "表单_分步 · 提交中": ({ onBack }) => (
    <SignUp onBack={onBack} initialStep={2} initialStatus="loading" />
  ),
  "表单_分步 · 没提交成功": ({ onBack }) => (
    <SignUp onBack={onBack} initialStep={2} initialStatus="failed" />
  ),
};

function SignUp(
  props: Pick<SignUpPageProps, "onBack"> &
    Partial<Pick<SignUpPageProps, "initialForm" | "initialStep" | "initialStatus">>,
) {
  return (
    <SignUpPage
      activity={ACTIVITY}
      today={TODAY}
      initialForm={FILLED}
      {...props}
      // 这里不接着往下走，点提交就看带原因的样子
      onSubmit={async () => ({
        title: "这里提交不了",
        message: "回到目录，点“从首页走一遍”可以报名成功。",
      })}
      onViewActivity={soon}
    />
  );
}
