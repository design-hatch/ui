import { useState } from "react";
import type { IconComponent } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Switch } from "@ui/mobile-soft/switch";
import { toast } from "@ui/mobile-soft/toast";
import { BellIcon, CalendarClockIcon, ClipboardListIcon, MessageIcon } from "../sample-icons";
import { SettingsFrame } from "./settings-frame";
import { attempt, type Outcome } from "./attempt";

export type NotificationSettings = {
  enabled: boolean;
  activities: boolean;
  messages: boolean;
  weekly: boolean;
};

const REMINDERS: readonly {
  key: Exclude<keyof NotificationSettings, "enabled">;
  icon: IconComponent;
  title: string;
  description: string;
}[] = [
  {
    key: "activities",
    icon: CalendarClockIcon,
    title: "活动提醒",
    description: "开始前 1 小时",
  },
  {
    key: "messages",
    icon: MessageIcon,
    title: "新消息",
    description: "有人回复或提到你",
  },
  {
    key: "weekly",
    icon: ClipboardListIcon,
    title: "每周小结",
    description: "周一上午 9:00",
  },
];

/** 设计稿“设置_开关联动”：关掉总开关，下面几项跟着禁用，但记住各自原来的选择 */
export function SettingsNotificationsPage({
  initialSettings,
  onBack,
  onSave,
}: {
  initialSettings: NotificationSettings;
  onBack: () => void;
  /** 每拨一次就存一次，不用等：开关马上变，没存上再拨回去 */
  onSave: (patch: Partial<NotificationSettings>) => Outcome;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const toggle = async (key: keyof NotificationSettings, value: boolean) => {
    setSettings((now) => ({ ...now, [key]: value }));
    const reason = await attempt(() => onSave({ [key]: value }), "没有保存成功，请重试");
    if (reason === undefined) return;
    setSettings((now) => ({ ...now, [key]: !value }));
    toast.error(reason);
  };
  const { enabled } = settings;

  return (
    <SettingsFrame title="通知" onBack={onBack}>
      <ListGroup footer="关闭后收不到任何提醒，包括集合时间变化。">
        <ListItem
          icon={BellIcon}
          title="接收通知"
          trailing={
            <Switch
              label="接收通知"
              value={enabled}
              onValueChange={(value) => toggle("enabled", value)}
            />
          }
        />
      </ListGroup>
      <ListGroup
        title="提醒内容"
        footer={enabled ? undefined : "打开“接收通知”后可以分别设置。"}
        divider="inset-icon"
      >
        {REMINDERS.map(({ key, icon, title, description }) => (
          <ListItem
            key={key}
            icon={icon}
            title={title}
            description={description}
            disabled={!enabled}
            trailing={
              <Switch
                label={title}
                value={settings[key]}
                disabled={!enabled}
                onValueChange={(value) => toggle(key, value)}
              />
            }
          />
        ))}
      </ListGroup>
    </SettingsFrame>
  );
}
