import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ListGroup, ListItem } from "@/components/ui/list";
import { toast } from "@/components/ui/toast";
import {
  BellIcon,
  BrushCleaningIcon,
  GlobeIcon,
  MoonIcon,
  PaletteIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "../sample-icons";
import { ConfirmDialog } from "./confirm-dialog";
import { SettingsFrame } from "./settings-frame";
import { attempt, type Outcome } from "./attempt";

/** 有单独页面的设置项 */
export type SettingsEntry =
  "profile" | "security" | "notifications" | "quiet-hours" | "appearance" | "language";

/** 写在右侧的当前选择，都写成给人看的文字 */
export type SettingsSummary = {
  notifications: string;
  quietHours: string;
  appearance: string;
  language: string;
  /** 占了多少空间，例如“128 MB” */
  cache: string;
};

/** 设计稿“设置_设置”。清理缓存点了就做，所以没有箭头 */
export function SettingsPage({
  summary,
  onBack,
  onOpen,
  onClearCache,
  onLogout,
}: {
  summary: SettingsSummary;
  onBack: () => void;
  onOpen: (entry: SettingsEntry) => void;
  /** 清理完由外面更新 summary.cache */
  onClearCache: () => Outcome;
  /** 成功以后由外面离开这一页。没登录就不传，不显示这个按钮 */
  onLogout?: () => Outcome;
}) {
  const [clearing, setClearing] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const clear = async () => {
    if (clearing) return;
    setClearing(true);
    const task = toast.loading("正在清理…");
    const reason = await attempt(onClearCache, "没有清理成功，请重试");
    if (reason === undefined) task.success("缓存已清理");
    else task.error(reason);
    setClearing(false);
  };
  const row = (entry: SettingsEntry) => () => onOpen(entry);

  return (
    <SettingsFrame title="设置" onBack={onBack}>
      <ListGroup title="账号" divider="inset-icon">
        <ListItem icon={UserRoundIcon} title="个人资料" onPress={row("profile")} />
        <ListItem icon={ShieldCheckIcon} title="账号和安全" onPress={row("security")} />
      </ListGroup>
      <ListGroup title="通知" divider="inset-icon">
        <ListItem
          icon={BellIcon}
          title="接收通知"
          value={summary.notifications}
          onPress={row("notifications")}
        />
        <ListItem
          icon={MoonIcon}
          title="勿扰时段"
          value={summary.quietHours}
          onPress={row("quiet-hours")}
        />
      </ListGroup>
      <ListGroup title="通用" divider="inset-icon">
        <ListItem
          icon={PaletteIcon}
          title="外观"
          value={summary.appearance}
          onPress={row("appearance")}
        />
        <ListItem
          icon={GlobeIcon}
          title="语言"
          value={summary.language}
          onPress={row("language")}
        />
        <ListItem
          icon={BrushCleaningIcon}
          title="清理缓存"
          value={summary.cache}
          trailing={null}
          onPress={clear}
        />
      </ListGroup>
      {onLogout && (
        <>
          <Button variant="danger" label="退出登录" onPress={() => setLeaving(true)} />
          <ConfirmDialog
            visible={leaving}
            title="退出登录？"
            message="退出后收不到活动提醒，重新登录就能看到原来的内容。"
            action="退出"
            onCancel={() => setLeaving(false)}
            onConfirm={onLogout}
          />
        </>
      )}
    </SettingsFrame>
  );
}
