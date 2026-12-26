import { useRouter } from "expo-router";
import { useState } from "react";
import { useLeaveGuard } from "@/components/ui/use-leave-guard";
import { useJoined } from "../../joined";
import { ACTIVITY, NEW_FORM, TODAY } from "../../layouts/sample-data";
import { LeaveReminder, SignUpPage } from "../../layouts/sign-up";

let failed = false;

/** 假装提交了一会儿。打开应用后的第一次故意失败，用来看重试 */
async function submit() {
  await new Promise((done) => setTimeout(done, 1500));
  if (failed) return;
  failed = true;
  throw new Error("没有提交成功");
}

export default function SignUpScreen() {
  const router = useRouter();
  const { setJoinedOn } = useJoined();
  const [changed, setChanged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const guard = useLeaveGuard(submitting ? "block" : changed ? "ask" : "allow");
  return (
    <>
      <SignUpPage
        activity={ACTIVITY}
        today={TODAY}
        initialForm={NEW_FORM}
        onBack={router.back}
        onFormChange={() => setChanged(true)}
        onViewActivity={() => guard.leaveBy(router.back)}
        onSubmit={async ({ date }) => {
          setSubmitting(true);
          try {
            await submit();
          } catch {
            // 不改回来，“返回”会一直被拦住
            setSubmitting(false);
            return { title: "网络不太稳定", message: "填好的内容都还在，再试一次。" };
          }
          setJoinedOn(date);
          guard.leaveBy(() => router.replace("/sample/signed-up"));
          return undefined;
        }}
      />
      <LeaveReminder visible={guard.asking} onStay={guard.stay} onLeave={guard.leave} />
    </>
  );
}
