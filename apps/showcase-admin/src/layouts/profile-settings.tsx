import { Bell, Lock, Palette, User } from "lucide-react";
import { useState } from "react";
import { Card } from "@ui/admin/card";
import { Field } from "@ui/admin/field";
import { Radio, RadioGroup } from "@ui/admin/radio";
import { SelectField } from "@ui/admin/select-field";
import { TextField } from "@ui/admin/text-field";
import { toast } from "@ui/admin/toast";
import { AvatarUpload } from "../components/avatar-upload";
import { attempt, type Request } from "./attempt";
import { ChangePassword } from "./change-password";
import { atMost, need, type Rules } from "./form-check.ts";
import { useUnsaved } from "./leave-dialog";
import { InstantRow, SaveCard, SettingRows } from "./settings-card";
import { SettingsFrame, type SettingsSection } from "./settings-frame";
import { phoneError } from "./settings-rules.ts";
import { type Device, SignedDevices } from "./signed-devices";
import { FormField, Pair } from "./use-form";

export type ProfileSection = "profile" | "security" | "notices" | "appearance";
const SECTIONS: readonly SettingsSection<ProfileSection>[] = [
  { value: "profile", label: "个人信息", icon: User },
  { value: "security", label: "登录和安全", icon: Lock },
  { value: "notices", label: "通知", icon: Bell },
  { value: "appearance", label: "外观和语言", icon: Palette },
];

export type ProfileValues = {
  profile: { name: string; title: string; phone: string };
  security: { twoStep: boolean };
  notices: { todos: boolean; mentions: boolean; weekly: boolean };
  locale: { language: string; dates: string; weekStart: string };
};

const RULES: Rules<ProfileValues["profile"]> = {
  name: (name) => need("请输入姓名")(name) ?? atMost(name.trim(), 20, "姓名"),
  title: (title) => atMost(title.trim(), 20, "职位"),
  phone: phoneError,
};
const LOCALE: Rules<ProfileValues["locale"]> = {};

const optionsOf = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }));
const LANGUAGES = optionsOf(["简体中文", "繁體中文", "English"]);
const DATES = optionsOf(["2026-12-23", "2026 年 12 月 23 日", "12/23/2026"]);
const WEEK_STARTS = optionsOf(["星期一", "星期日"]);

/** 自己账号的设置：个人信息、登录和安全、通知、外观和语言 */
export function ProfileSettings<Appearance extends string>({
  values: first,
  email,
  devices: firstDevices,
  now,
  appearance,
  appearances,
  onAppearanceChange,
  onSave,
  onUploadAvatar,
  onChangePassword,
  onSignOutDevice,
  onUnsavedChange,
}: {
  values: ProfileValues;
  /** 登录用的邮箱，自己不能改 */
  email: string;
  devices: readonly Device[];
  /** 现在的时间，写成 2026-12-23 14:30 */
  now: string;
  /** 浅色、深色还是跟随系统，选了马上变 */
  appearance: Appearance;
  appearances: readonly { value: Appearance; label: string }[];
  onAppearanceChange: (appearance: Appearance) => void;
  /** 只传改了的那一组、那几项 */
  onSave: Request<[group: keyof ProfileValues, change: object]>;
  onUploadAvatar: Request<[file: File]>;
  onChangePassword: Request<[current: string, next: string]>;
  onSignOutDevice: Request<[id: string]>;
  /** 有没有还没保存的修改，换页面时由外面的路由拦 */
  onUnsavedChange?: (unsaved: boolean) => void;
}) {
  const [section, setSection] = useState<ProfileSection>("profile");
  const [values, setValues] = useState(first);
  const [devices, setDevices] = useState(firstDevices);
  const [dirty, setDirty] = useState(false);
  const [avatar, setAvatar] = useState<File>();
  const [uploading, setUploading] = useState(false);
  useUnsaved(dirty, onUnsavedChange);

  /** 存好了才改页面里的。两个开关先后回来时，各改各的那一项 */
  const save =
    <Group extends keyof ProfileValues>(group: Group) =>
    async (change: Partial<ProfileValues[Group]>) => {
      const reason = await attempt(() => onSave(group, change));
      if (!reason) setValues((before) => ({ ...before, [group]: { ...before[group], ...change } }));
      return reason;
    };
  const notice = (key: keyof ProfileValues["notices"], label: string, description: string) => (
    <InstantRow
      label={label}
      description={description}
      checked={values.notices[key]}
      onSave={(checked) => save("notices")({ [key]: checked })}
    />
  );
  const signOut = async (gone: string) => {
    const reason = await attempt(() => onSignOutDevice(gone));
    if (!reason) setDevices((before) => before.filter(({ id }) => id !== gone));
    return reason;
  };
  /** 头像选好就传，不用等下面的“保存” */
  const upload = async (file: File) => {
    setUploading(true);
    const reason = await attempt(() => onUploadAvatar(file));
    setUploading(false);
    if (reason) return toast.error(`头像没有更换：${reason}`);
    setAvatar(file);
    toast.success("头像已更换");
  };

  return (
    <SettingsFrame
      title="个人设置"
      description="只影响你自己的账号。"
      sections={SECTIONS}
      value={section}
      onValueChange={setSection}
      dirty={dirty}
    >
      {section === "profile" && (
        <>
          <SaveCard
            title="个人信息"
            saved={values.profile}
            rules={RULES}
            onSave={save("profile")}
            onDirtyChange={setDirty}
          >
            {(form) => (
              <>
                <AvatarUpload
                  name={values.profile.name}
                  file={avatar}
                  uploading={uploading}
                  maxMB={2}
                  onSelect={upload}
                />
                <Pair>
                  <FormField form={form} name="name" label="姓名" required>
                    <TextField
                      autoComplete="name"
                      value={form.values.name}
                      onValueChange={(name) => form.set({ name })}
                    />
                  </FormField>
                  <FormField form={form} name="title" label="职位">
                    <TextField
                      autoComplete="organization-title"
                      value={form.values.title}
                      onValueChange={(title) => form.set({ title })}
                    />
                  </FormField>
                </Pair>
                <Pair>
                  <Field label="邮箱" required description="由管理员修改" disabled>
                    <TextField value={email} onValueChange={() => {}} />
                  </Field>
                  <FormField form={form} name="phone" label="手机号">
                    <TextField
                      type="tel"
                      autoComplete="tel"
                      value={form.values.phone}
                      onValueChange={(phone) => form.set({ phone })}
                    />
                  </FormField>
                </Pair>
              </>
            )}
          </SaveCard>
          <SignedDevices devices={devices} now={now} onSignOut={signOut} />
        </>
      )}

      {section === "security" && (
        <>
          <ChangePassword email={email} onChange={onChangePassword} onDirtyChange={setDirty} />
          <Card title="两步验证">
            <InstantRow
              label="登录时再验证一次"
              description="除了密码，还要输入手机上的验证码。"
              checked={values.security.twoStep}
              onSave={(twoStep) => save("security")({ twoStep })}
            />
          </Card>
        </>
      )}

      {section === "notices" && (
        <Card title="什么时候通知我">
          <SettingRows>
            {notice("todos", "有新的待办", "有人把审批或任务交给你时。")}
            {notice("mentions", "有人提到我", "在评论里被提到、评论被回复时。")}
            {notice("weekly", "每周汇总", "每周一早上发一封邮件，写上周做完了什么。")}
          </SettingRows>
        </Card>
      )}

      {section === "appearance" && (
        <>
          <Card title="外观">
            <RadioGroup
              aria-label="外观"
              layout="horizontal"
              value={appearance}
              onValueChange={onAppearanceChange}
            >
              {appearances.map(({ value, label }) => (
                <Radio key={value} value={value}>
                  {label}
                </Radio>
              ))}
            </RadioGroup>
          </Card>
          <SaveCard
            title="语言和日期"
            saved={values.locale}
            rules={LOCALE}
            doneText="已保存，刷新页面后生效"
            onSave={save("locale")}
            onDirtyChange={setDirty}
          >
            {(form) => (
              <>
                <FormField form={form} name="language" label="语言" required>
                  <SelectField
                    options={LANGUAGES}
                    value={form.values.language}
                    onValueChange={(language) => form.set({ language })}
                  />
                </FormField>
                <Pair>
                  <FormField form={form} name="dates" label="日期写法" required>
                    <SelectField
                      options={DATES}
                      value={form.values.dates}
                      onValueChange={(dates) => form.set({ dates })}
                    />
                  </FormField>
                  <FormField form={form} name="weekStart" label="每周从哪天开始" required>
                    <SelectField
                      options={WEEK_STARTS}
                      value={form.values.weekStart}
                      onValueChange={(weekStart) => form.set({ weekStart })}
                    />
                  </FormField>
                </Pair>
              </>
            )}
          </SaveCard>
        </>
      )}
    </SettingsFrame>
  );
}
