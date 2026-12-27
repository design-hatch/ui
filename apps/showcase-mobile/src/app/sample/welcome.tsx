import { useRouter } from "expo-router";
import { OnboardingPage } from "../../layouts/onboarding";
import { wait } from "../../layouts/sample-load";
import { soon } from "../../soon";

/** 首次打开：先看协议，再看三页介绍。看完换成首页，不能再退回来 */
export default function WelcomeScreen() {
  const router = useRouter();
  const enter = () => router.replace("/sample");
  return (
    <OnboardingPage
      initialPrivacy="asking"
      // 协议还没做：等提示停完再把弹层弹回来
      onOpenAgreement={async () => {
        soon();
        await wait(3000);
      }}
      onAgree={() => {}}
      onBrowse={enter}
      onDone={enter}
    />
  );
}
