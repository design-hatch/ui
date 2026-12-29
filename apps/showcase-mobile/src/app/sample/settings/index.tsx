import { useRouter } from "expo-router";
import { SettingsPage } from "../../../layouts/settings";
import { useNetwork } from "../../../sample-app/network";
import { useSession } from "../../../sample-app/session";
import { soon } from "../../../soon";
import { THEMES, useThemeChoice } from "../../../theme";

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useThemeChoice();
  const { signedIn, need, signOut, settings, setSettings } = useSession();
  const { request } = useNetwork();
  return (
    <SettingsPage
      summary={{
        notifications: settings.notifications.enabled ? "已打开" : "已关闭",
        quietHours: "22:00–07:00",
        appearance: THEMES.find(({ value }) => value === theme)?.label ?? "",
        language: "简体中文",
        cache: settings.cache,
      }}
      onBack={router.back}
      onOpen={(entry) => {
        if (entry === "quiet-hours" || entry === "language") soon();
        else if (entry === "profile" || entry === "security")
          need(() => router.push(`/sample/settings/${entry}`));
        else router.push(`/sample/settings/${entry}`);
      }}
      onClearCache={async () => {
        await request("clear-cache", 1500);
        setSettings(() => ({ cache: "0 MB" }));
        return undefined;
      }}
      onLogout={
        signedIn
          ? async () => {
              await request("logout");
              signOut();
              router.back();
              return undefined;
            }
          : undefined
      }
    />
  );
}
