import { Stack, useRouter } from "expo-router";
import { PictureStatusBar } from "@/components/ui/status-bar";
import { CropAvatarPage } from "../../../layouts/crop-avatar";
import { useNetwork } from "../../../sample-app/network";
import { useSession } from "../../../sample-app/session";
import { PHOTO, PHOTO_SIZE } from "../../../samples/settings";
import { soon } from "../../../soon";

export default function AvatarScreen() {
  const router = useRouter();
  const { update } = useSession();
  const { request } = useNetwork();
  return (
    <>
      {/* 只认左边缘的返回手势，别抢走拖动照片 */}
      <Stack.Screen options={{ fullScreenGestureEnabled: false }} />
      <PictureStatusBar onPicture />
      <CropAvatarPage
        image={PHOTO}
        imageSize={PHOTO_SIZE}
        onBack={router.back}
        onRotate={soon}
        // 没装处理图片的库，裁不了：头像用的是整张照片的中间
        onUse={async () => {
          await request("avatar", 1000);
          update(() => ({ avatar: PHOTO }));
          router.back();
          return undefined;
        }}
      />
    </>
  );
}
