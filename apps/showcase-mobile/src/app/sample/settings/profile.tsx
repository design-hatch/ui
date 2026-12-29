import { useRouter } from "expo-router";
import { EditProfilePage } from "../../../layouts/edit-profile";
import { useNetwork } from "../../../sample-app/network";
import { useSession } from "../../../sample-app/session";
import { REGIONS } from "../../../samples/settings";
import { soon } from "../../../soon";

export default function ProfileScreen() {
  const router = useRouter();
  const { account, update } = useSession();
  const { request } = useNetwork();
  return (
    <EditProfilePage
      initialProfile={account.profile}
      avatar={account.avatar}
      regions={REGIONS}
      onBack={router.back}
      // 不打开相册，直接拿一张示例照片去裁
      onChangeAvatar={() => router.push("/sample/settings/avatar")}
      onRetryAvatar={soon}
      onSave={async (patch) => {
        await request(`profile-${Object.keys(patch).join()}`);
        update(({ profile }) => ({ profile: { ...profile, ...patch } }));
        return undefined;
      }}
    />
  );
}
