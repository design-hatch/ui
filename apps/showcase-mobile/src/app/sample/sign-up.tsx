import { useRouter } from "expo-router";
import { useState } from "react";
import { useLeaveGuard } from "@ui/mobile-soft/use-leave-guard";
import { LeaveReminder, SignUpPage } from "../../layouts/sign-up";
import { useNetwork } from "../../sample-app/network";
import { useSession } from "../../sample-app/session";
import { ACTIVITY, NEW_FORM, TODAY } from "../../samples/data";

export default function SignUpScreen() {
  const router = useRouter();
  const { account, update } = useSession();
  const { request } = useNetwork();
  const [changed, setChanged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const guard = useLeaveGuard(submitting ? "block" : changed ? "ask" : "allow");
  return (
    <>
      <SignUpPage
        activity={ACTIVITY}
        today={TODAY}
        initialForm={{ ...NEW_FORM, name: account.profile.nickname }}
        onBack={router.back}
        onFormChange={() => setChanged(true)}
        onViewActivity={() => guard.leaveBy(router.back)}
        onSubmit={async ({ date }) => {
          setSubmitting(true);
          try {
            await request("sign-up", 1500);
          } catch {
            // 不改回来，“返回”会一直被拦住
            setSubmitting(false);
            return { title: "网络不太稳定", message: "填好的内容都还在，再试一次。" };
          }
          update(() => ({ joinedOn: date }));
          guard.leaveBy(() => router.replace("/sample/signed-up"));
          return undefined;
        }}
      />
      <LeaveReminder visible={guard.asking} onStay={guard.stay} onLeave={guard.leave} />
    </>
  );
}
