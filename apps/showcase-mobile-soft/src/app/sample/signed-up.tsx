import { useRouter } from "expo-router";
import { SignedUpPage } from "../../layouts/submitted";
import { useSession } from "../../sample-app/session";
import { ACTIVITY, TODAY } from "../../samples/data";

export default function SignedUpScreen() {
  const router = useRouter();
  const { joinedOn = ACTIVITY.day } = useSession().account;
  return (
    <SignedUpPage
      activity={ACTIVITY}
      date={joinedOn}
      today={TODAY}
      onDone={() => router.dismissTo("/sample")}
      // 报名页已经换成这一页，下面就是活动详情
      onViewActivity={router.back}
    />
  );
}
