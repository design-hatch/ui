import { wait } from "../../samples/fake-load";
import { soon } from "../../soon";
import type { Screens } from "../names";
import { OnboardingPage, type OnboardingPageProps } from "../onboarding";

export const ONBOARDING: Screens<"引导"> = {
  引导_隐私同意: ({ onBack }) => <Onboarding onDone={onBack} initialPrivacy="asking" />,
  引导_不同意: ({ onBack }) => <Onboarding onDone={onBack} initialPrivacy="declined" />,
  "引导_第 1 页": ({ onBack }) => <Onboarding onDone={onBack} />,
  "引导_第 2 页": ({ onBack }) => <Onboarding onDone={onBack} initialPage={1} />,
  引导_最后一页: ({ onBack }) => <Onboarding onDone={onBack} initialPage={2} />,
};

function Onboarding(props: Pick<OnboardingPageProps, "onDone" | "initialPage" | "initialPrivacy">) {
  return (
    <OnboardingPage
      {...props}
      // 协议还没做：等提示停完再把弹层弹回来，正好看得到这一来一回
      onOpenAgreement={async () => {
        soon();
        await wait(3000);
      }}
      onAgree={() => {}}
      onBrowse={props.onDone}
    />
  );
}
