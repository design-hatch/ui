import { useRouter } from "expo-router";
import { CommentsPage, signThread } from "../../layouts/comments";
import { Loaded } from "../../sample-app/loaded";
import { useSession } from "../../sample-app/session";
import { soon } from "../../soon";

export default function CommentsScreen() {
  const router = useRouter();
  const { signedIn, account, need, thread, setThread } = useSession();
  return (
    <Loaded name="comments" title="评论" onBack={router.back}>
      <CommentsPage
        thread={signedIn ? thread : signThread(thread, account.profile.nickname)}
        onChange={setThread}
        me={account.profile.nickname}
        // 不登录也能看。要写的时候先去登录，回来写好的字还在
        allow={() => {
          if (!signedIn) need();
          return signedIn;
        }}
        onBack={router.back}
        onCopy={soon}
      />
    </Loaded>
  );
}
