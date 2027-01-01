import { useRouter } from "expo-router";
import { SettingsNotificationsPage } from "../../../layouts/settings-notifications";
import { useNetwork } from "../../../sample-app/network";
import { useSession } from "../../../sample-app/session";

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const { settings, setSettings } = useSession();
  const { request } = useNetwork();
  return (
    <SettingsNotificationsPage
      initialSettings={settings.notifications}
      onBack={router.back}
      onSave={async (patch) => {
        await request(`notifications-${Object.keys(patch).join()}`);
        setSettings((now) => ({ notifications: { ...now.notifications, ...patch } }));
        return undefined;
      }}
    />
  );
}
