import { useRouter } from "expo-router";
import { EditProfilePage } from "../../../layouts/edit-profile";
import { REGIONS } from "../../../layouts/screens/settings";
import { useNetwork } from "../../../network";
import { useSession } from "../../../session";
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
