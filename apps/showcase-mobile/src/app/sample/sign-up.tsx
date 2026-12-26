import { useRouter } from "expo-router";
import { useState } from "react";
import { useJoined } from "../../joined";
import { LeaveReminder, NEW_FORM, SignUpPage } from "../../layouts/sign-up";
import { useLeaveGuard } from "../../use-leave-guard";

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
  const [form, setForm] = useState(NEW_FORM);
  const [submitting, setSubmitting] = useState(false);
  const guard = useLeaveGuard(submitting ? "block" : form === NEW_FORM ? "allow" : "ask");
  return (
    <>
      <SignUpPage
        onBack={router.back}
        onFormChange={setForm}
        onSubmit={async ({ date }) => {
          setSubmitting(true);
          try {
            await submit();
          } catch {
            // 不改回来，“返回”会一直被拦住
            setSubmitting(false);
            return false;
          }
          setJoinedOn(date);
          guard.leaveBy(() => router.replace("/sample/signed-up"));
          return true;
        }}
      />
      <LeaveReminder visible={guard.asking} onStay={guard.stay} onLeave={guard.leave} />
    </>
  );
}
