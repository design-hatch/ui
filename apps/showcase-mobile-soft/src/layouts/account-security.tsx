import { useState } from "react";
import { Button } from "@ui/mobile-soft/button";
import { Dialog } from "@ui/mobile-soft/dialog";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import type { LogoComponent } from "../components/social-login-button";
import { toast } from "@ui/mobile-soft/toast";
import {
  LockKeyholeIcon,
  MailIcon,
  MonitorSmartphoneIcon,
  SmartphoneIcon,
  UserRoundXIcon,
} from "../sample-icons";
import { ConfirmDialog } from "./confirm-dialog";
import { SettingsFrame } from "./settings-frame";
import { attempt, type Outcome } from "./attempt";

/** 有单独页面的几项 */
export type SecurityEntry = "phone" | "email" | "password" | "devices" | "delete";

export type SocialAccount = {
  id: string;
  /** 例如“微信” */
  name: string;
  /** 平台的标志，微信用 WechatLogo，其他平台由项目按官方文件自己做 */
  logo: LogoComponent;
  bound: boolean;
};

export type Security = {
  /** 遮住中间几位，例如 138****5678。没绑定就不传 */
  phone?: string;
  email?: string;
  hasPassword: boolean;
  /** 支持哪些平台就传哪些，绑定和解绑以后由外面更新 */
  socials: readonly SocialAccount[];
  /** 登录过几台设备 */
  devices: number;
};

const boundText = (bound: boolean) => (bound ? "已绑定" : "未绑定");

/** 设计稿“设置_账号和安全”。只剩一种登录方式时不能解绑，不然再也登录不了 */
export function AccountSecurityPage({
  security: { phone, email, hasPassword, socials, devices },
  onBack,
  onOpen,
  onBind,
  onUnbind,
}: {
  security: Security;
  onBack: () => void;
  onOpen: (entry: SecurityEntry) => void;
  onBind: (id: string) => Outcome;
  onUnbind: (id: string) => Outcome;
}) {
  // 对话框淡出时还要显示名字，所以开没开单独记
  const [target, setTarget] = useState<SocialAccount>();
  const [asking, setAsking] = useState<"unbind" | "only">();
  const [binding, setBinding] = useState(false);
  const close = () => setAsking(undefined);
  const ways = [phone, email].filter(Boolean).length + socials.filter((item) => item.bound).length;

  const press = async (account: SocialAccount) => {
    if (account.bound) {
      setTarget(account);
      setAsking(ways > 1 ? "unbind" : "only");
      return;
    }
    if (binding) return;
    setBinding(true);
    const reason = await attempt(() => onBind(account.id), "没有绑定成功，请重试");
    setBinding(false);
    if (reason === undefined) toast.success(`已绑定${account.name}`);
    else toast.error(reason);
  };
  const row = (entry: SecurityEntry) => () => onOpen(entry);
  const name = target?.name ?? "";

  return (
    <SettingsFrame title="账号和安全" onBack={onBack}>
      <ListGroup title="登录方式" divider={50}>
        <ListItem
          icon={SmartphoneIcon}
          title="手机号"
          value={phone ?? boundText(false)}
          onPress={row("phone")}
        />
        <ListItem
          icon={MailIcon}
          title="邮箱"
          value={email ?? boundText(false)}
          onPress={row("email")}
        />
        <ListItem
          icon={LockKeyholeIcon}
          title="登录密码"
          value={hasPassword ? "已设置" : "未设置"}
          onPress={row("password")}
        />
      </ListGroup>
      {socials.length > 0 && (
        <ListGroup title="第三方账号" divider={50}>
          {socials.map((account) => (
            <ListItem
              key={account.id}
              icon={account.logo}
              title={account.name}
              value={boundText(account.bound)}
              onPress={() => press(account)}
            />
          ))}
        </ListGroup>
      )}
      <ListGroup divider={50}>
        <ListItem
          icon={MonitorSmartphoneIcon}
          title="登录过的设备"
          value={`${devices} 台`}
          onPress={row("devices")}
        />
        <ListItem icon={UserRoundXIcon} title="注销账号" onPress={row("delete")} />
      </ListGroup>

      <ConfirmDialog
        visible={asking === "unbind"}
        title={`解绑${name}？`}
        message={`解绑后不能再用${name}登录，账号里的内容不变。`}
        action="解绑"
        onCancel={close}
        onConfirm={async () => {
          const reason = target && (await onUnbind(target.id));
          if (reason === undefined) {
            close();
            toast.success(`已解绑${name}`);
          }
          return reason;
        }}
      />
      <Dialog
        visible={asking === "only"}
        title="先绑定别的登录方式"
        message={`现在只能用${name}登录，解绑后就进不来了。`}
        onRequestClose={close}
        actions={<Button label="知道了" onPress={close} />}
      />
    </SettingsFrame>
  );
}
