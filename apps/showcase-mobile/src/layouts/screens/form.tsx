import { soon } from "../../soon";
import type { Screens } from "../names";
import { NEW_FORM, SignUpPage, type SignUpPageProps } from "../sign-up";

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

function SignUp(props: Omit<SignUpPageProps, "onSubmit">) {
  return (
    <SignUpPage
      initialForm={FILLED}
      {...props}
      onSubmit={async () => {
        soon();
        return false;
      }}
    />
  );
}
