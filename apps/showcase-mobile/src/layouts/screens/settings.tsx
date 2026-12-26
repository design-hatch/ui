import { useState } from "react";
import { WechatLogo } from "@/components/ui/social-logo";
import { PictureStatusBar } from "@/components/ui/status-bar";
import { toast } from "@/components/ui/toast";
import {
  CalendarCheckIcon,
  MessageIcon,
  MoonIcon,
  SmartphoneIcon,
  SunIcon,
  TicketIcon,
  UserRoundIcon,
} from "../../sample-icons";
import { soon } from "../../soon";
import { setThemeChoice, type ThemeChoice, themeChoice } from "../../theme";
import { AboutPage } from "../about";
import { AccountSecurityPage } from "../account-security";
import { CropAvatarPage } from "../crop-avatar";
import { DeleteAccountPage, DeleteAccountVerifyPage } from "../delete-account";
import { EditProfilePage } from "../edit-profile";
import type { Screens } from "../names";
import { wait } from "../sample-load";
import { SettingsPage } from "../settings";
import { SettingsChoicePage } from "../settings-choice";
import { SettingsNotificationsPage } from "../settings-notifications";

/** 头像用的照片，裁剪的也是这一张 */
const PHOTO = require("../../../assets/photos/home-desk.jpg");

/** 假装存到服务器，都会成功 */
const save = async () => {
  await wait(1000);
  return undefined;
};

const THEMES = [
  { value: "unspecified", label: "跟随系统", icon: SmartphoneIcon },
  { value: "light", label: "浅色", icon: SunIcon },
  { value: "dark", label: "深色", icon: MoonIcon },
] as const satisfies readonly { value: ThemeChoice; label: string; icon: typeof SunIcon }[];

const REGIONS = [
  {
    value: "zhejiang",
    label: "浙江",
    children: [
      { value: "hangzhou", label: "杭州" },
      { value: "ningbo", label: "宁波" },
      { value: "wenzhou", label: "温州" },
    ],
  },
  {
    value: "jiangsu",
    label: "江苏",
    children: [
      { value: "nanjing", label: "南京" },
      { value: "suzhou", label: "苏州" },
      { value: "wuxi", label: "无锡" },
    ],
  },
  { value: "shanghai", label: "上海", children: [{ value: "shanghai", label: "上海" }] },
];

/** 能通过的验证码 */
const CODE = "470369";

const EFFECTS = [
  {
    icon: UserRoundIcon,
    title: "个人资料",
    description: "头像、昵称、手机号和邮箱会删除",
  },
  { icon: CalendarCheckIcon, title: "活动和收藏", description: "报名、收藏和足迹会删除" },
  { icon: TicketIcon, title: "卡券", description: "没用完的会作废，请先用掉" },
  { icon: MessageIcon, title: "评论", description: "内容保留，名字改成“已注销用户”" },
];

export const SETTINGS: Screens<"设置"> = {
  设置_设置: ({ onBack }) => <Settings onBack={onBack} />,
  设置_选一项: ({ onBack }) => <Appearance onBack={onBack} />,
  设置_开关联动: ({ onBack }) => (
    <SettingsNotificationsPage
      initialSettings={{ enabled: false, activities: true, messages: true, weekly: false }}
      onBack={onBack}
      onSave={save}
    />
  ),
  设置_关于: ({ onBack }) => (
    <AboutPage
      appName="应用名称"
      version="2.4.0"
      email="help@example.com"
      notices={["© 2026 公司名称", "备案号"]}
      onBack={onBack}
      onUpdate={() => toast.text("已经是最新版本")}
      onOpenAgreement={soon}
      onContact={soon}
    />
  ),
  设置_个人资料: ({ onBack }) => (
    <EditProfilePage
      initialProfile={{
        nickname: "张三",
        bio: "周末常去爬山，也喜欢拍照",
        birthday: { month: 5, day: 12 },
        region: ["zhejiang", "hangzhou"],
      }}
      avatar={PHOTO}
      regions={REGIONS}
      onBack={onBack}
      onChangeAvatar={soon}
      onRetryAvatar={soon}
      onSave={save}
    />
  ),
  设置_裁剪头像: ({ onBack }) => (
    <>
      <PictureStatusBar onPicture />
      <CropAvatarPage
        image={PHOTO}
        imageSize={{ width: 1344, height: 756 }}
        onBack={onBack}
        // 展示应用没装处理图片的库，转不了
        onRotate={soon}
        onUse={async ({ width, height }) => {
          await wait(1000);
          toast.success(`已裁成 ${width}×${height}`);
          onBack();
          return undefined;
        }}
      />
    </>
  ),
  设置_账号和安全: ({ onBack }) => <Security onBack={onBack} />,
  设置_注销说明: ({ onBack }) => (
    <DeleteAccountPage
      effects={EFFECTS}
      note="15 个工作日内处理完。依法要留的记录单独保存，到期后删除。"
      onBack={onBack}
      onContinue={soon}
    />
  ),
  "设置_注销 · 验证并确认": ({ onBack }) => (
    <DeleteAccountVerifyPage
      target="138****5678"
      initialCode={CODE}
      startConfirming
      onBack={onBack}
      onSubmit={async (code) => {
        await wait(1000);
        return code === CODE ? undefined : "验证码不对，请检查后重新输入";
      }}
      onResend={save}
      onDelete={async () => {
        await wait(1500);
        onBack();
        return undefined;
      }}
    />
  ),
};

function Settings({ onBack }: { onBack: () => void }) {
  const [cache, setCache] = useState("128 MB");
  return (
    <SettingsPage
      summary={{
        notifications: "已打开",
        quietHours: "22:00–07:00",
        appearance: "跟随系统",
        language: "简体中文",
        cache,
      }}
      onBack={onBack}
      onOpen={soon}
      onClearCache={async () => {
        await wait(1500);
        setCache("0 MB");
        return undefined;
      }}
      onLogout={async () => {
        await wait(1000);
        onBack();
        return undefined;
      }}
    />
  );
}

/** 真的会切换展示应用的深浅色，和首页右上角的一样 */
function Appearance({ onBack }: { onBack: () => void }) {
  const [choice, setChoice] = useState(themeChoice);
  return (
    <SettingsChoicePage
      title="外观"
      group="深浅色"
      note="跟随系统时，手机切换深色模式，应用也会跟着变。"
      options={THEMES}
      value={choice}
      onChange={(value) => {
        setChoice(value);
        setThemeChoice(value);
      }}
      onBack={onBack}
    />
  );
}

function Security({ onBack }: { onBack: () => void }) {
  const [wechat, setWechat] = useState(true);
  const change = (bound: boolean) => async () => {
    await wait(1000);
    setWechat(bound);
    return undefined;
  };
  return (
    <AccountSecurityPage
      security={{
        phone: "138****5678",
        hasPassword: true,
        socials: [{ id: "wechat", name: "微信", logo: WechatLogo, bound: wechat }],
        devices: 3,
      }}
      onBack={onBack}
      onOpen={soon}
      onBind={change(true)}
      onUnbind={change(false)}
    />
  );
}
