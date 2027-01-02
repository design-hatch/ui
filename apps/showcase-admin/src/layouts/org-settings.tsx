import { Bell, Building2, Database, Plug, Receipt, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { ConfirmDialog } from "@ui/admin/confirm-dialog";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { NumberField } from "@ui/admin/number-field";
import { SelectField } from "@ui/admin/select-field";
import { TextField } from "@ui/admin/text-field";
import { toast } from "@ui/admin/toast";
import { attempt, type Request } from "./attempt";
import { dayText } from "./day-text.ts";
import { emailError } from "./email.ts";
import { atMost, need, type Rules } from "./form-check.ts";
import { useUnsaved } from "./leave-dialog";
import { SettingRow } from "./setting-row";
import { ActionRow, InstantRow, SaveCard, SettingRows } from "./settings-card";
import { SettingsFrame, type SettingsSection } from "./settings-frame";
import { taxIdError } from "./settings-rules.ts";
import { FormField, Pair } from "./use-form";

export type OrgSection = "basic" | "security" | "notices" | "data" | "integrations" | "billing";
export const ORG_SECTIONS: readonly SettingsSection<OrgSection>[] = [
  { value: "basic", label: "基本信息", icon: Building2 },
  { value: "security", label: "安全", icon: ShieldCheck },
  { value: "notices", label: "通知", icon: Bell },
  { value: "data", label: "数据和备份", icon: Database },
  { value: "integrations", label: "集成", icon: Plug },
  { value: "billing", label: "账单", icon: Receipt },
];

export type OrgSettingsValues = {
  basic: { name: string; email: string; timeZone: string; currency: string };
  signIn: {
    twoStep: boolean;
    singleSignOn: boolean;
    passwordLength: number | null;
    timeout: string;
  };
  access: { limited: boolean; mobile: boolean };
  notices: { joining: boolean; risks: boolean; backups: boolean };
  backup: { daily: boolean; at: string; keep: string };
  integrations: { directory: boolean; push: boolean; api: boolean };
  invoice: { title: string; taxId: string; email: string };
};

/** 只读的，由系统给 */
export type OrgFacts = {
  /** 一共几位成员 */
  members: number;
  /** 允许登录的地址有几个 */
  addresses: number;
  /** 上次备份的时间，写成 2026-12-23 02:00 */
  backedUp: string;
  plan: { name: string; seats: number; until: string };
};

const optionsOf = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }));
const TIME_ZONES = optionsOf(["北京时间（UTC+8）", "东京时间（UTC+9）", "伦敦时间（UTC+0）"]);
const CURRENCIES = optionsOf(["人民币（¥）", "美元（$）", "欧元（€）"]);
const TIMEOUTS = optionsOf(["15 分钟", "30 分钟", "1 小时", "8 小时"]);
const HOURS = optionsOf(["00:00", "02:00", "04:00", "06:00"]);
const KEEPS = optionsOf(["7 天", "30 天", "90 天", "一年"]);

const BASIC: Rules<OrgSettingsValues["basic"]> = {
  name: (name) => need("请输入组织名称")(name) ?? atMost(name.trim(), 30, "组织名称"),
  email: emailError,
};
const SIGN_IN: Rules<OrgSettingsValues["signIn"]> = {
  passwordLength: need("请输入 8 到 32 之间的数字"),
};
const BACKUP: Rules<OrgSettingsValues["backup"]> = {};
const INVOICE: Rules<OrgSettingsValues["invoice"]> = {
  title: need("请输入发票抬头"),
  taxId: taxIdError,
  email: emailError,
};

/** 整个组织的设置。有输入框的卡片单独保存，只有开关的立即生效 */
export function OrgSettings({
  section,
  onSectionChange,
  settings,
  facts: firstFacts,
  now,
  onSave,
  onBackUp,
  onSignOutAll,
  onSignedOut,
  onShowBills,
  onUnsavedChange,
}: {
  section: OrgSection;
  onSectionChange: (section: OrgSection) => void;
  settings: OrgSettingsValues;
  facts: OrgFacts;
  /** 现在的时间，写成 2026-12-23 14:30 */
  now: string;
  /** 只传改了的那一组、那几项 */
  onSave: Request<[group: keyof OrgSettingsValues, change: object]>;
  onBackUp: Request;
  onSignOutAll: Request;
  /** 所有人都退出了，自己也要重新登录 */
  onSignedOut: () => void;
  onShowBills: () => void;
  /** 有没有还没保存的修改，换页面时由外面的路由拦 */
  onUnsavedChange?: (unsaved: boolean) => void;
}) {
  const [values, setValues] = useState(settings);
  const [facts, setFacts] = useState(firstFacts);
  const [dirty, setDirty] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  useUnsaved(dirty, onUnsavedChange);

  /** 存好了才改页面里的。两个开关先后回来时，各改各的那一项 */
  const save =
    <Group extends keyof OrgSettingsValues>(group: Group) =>
    async (change: Partial<OrgSettingsValues[Group]>) => {
      const reason = await attempt(() => onSave(group, change));
      if (!reason) setValues((before) => ({ ...before, [group]: { ...before[group], ...change } }));
      return reason;
    };
  /** 一个立即生效的开关 */
  const instant = <Group extends "access" | "notices" | "integrations">(
    group: Group,
    key: keyof OrgSettingsValues[Group] & string,
    label: string,
    description: string,
  ) => (
    <InstantRow
      label={label}
      description={description}
      checked={values[group][key] as boolean}
      onSave={(checked) => save(group)({ [key]: checked } as Partial<OrgSettingsValues[Group]>)}
    />
  );

  const backUp = async () => {
    setBackingUp(true);
    const reason = await attempt(onBackUp);
    setBackingUp(false);
    if (reason) return toast.error(`没有备份：${reason}`);
    setFacts((before) => ({ ...before, backedUp: now }));
    toast.success("已备份");
  };
  const signOutAll = async () => {
    const reason = await attempt(onSignOutAll);
    if (reason) {
      toast.error(`没有退出：${reason}`);
      return false;
    }
    toast.success("所有设备都已退出，请重新登录");
    // 登录都没有了，填了一半的也存不了，不用再问
    onUnsavedChange?.(false);
    onSignedOut();
    return true;
  };

  return (
    <SettingsFrame
      title="设置"
      description="对整个组织生效，只有管理员能修改。"
      sections={ORG_SECTIONS}
      value={section}
      onValueChange={onSectionChange}
      dirty={dirty}
    >
      {section === "basic" && (
        <SaveCard
          title="基本信息"
          saved={values.basic}
          rules={BASIC}
          onSave={save("basic")}
          onDirtyChange={setDirty}
        >
          {(form) => (
            <>
              <Pair>
                <FormField form={form} name="name" label="组织名称" required>
                  <TextField
                    value={form.values.name}
                    onValueChange={(name) => form.set({ name })}
                  />
                </FormField>
                <FormField
                  form={form}
                  name="email"
                  label="联系邮箱"
                  required
                  description="系统有事时发到这里。"
                >
                  <TextField
                    type="email"
                    value={form.values.email}
                    onValueChange={(email) => form.set({ email })}
                  />
                </FormField>
              </Pair>
              <Pair>
                <FormField form={form} name="timeZone" label="时区" required>
                  <SelectField
                    options={TIME_ZONES}
                    value={form.values.timeZone}
                    onValueChange={(timeZone) => form.set({ timeZone })}
                  />
                </FormField>
                <FormField form={form} name="currency" label="金额单位" required>
                  <SelectField
                    options={CURRENCIES}
                    value={form.values.currency}
                    onValueChange={(currency) => form.set({ currency })}
                  />
                </FormField>
              </Pair>
            </>
          )}
        </SaveCard>
      )}

      {section === "security" && (
        <>
          <SaveCard
            title="登录安全"
            saved={values.signIn}
            rules={SIGN_IN}
            onSave={save("signIn")}
            onDirtyChange={setDirty}
          >
            {(form) => (
              <SettingRows>
                <SettingRow
                  label="必须使用两步验证"
                  description="成员下次登录时会要求设置。"
                  checked={form.values.twoStep}
                  onCheckedChange={(twoStep) => form.set({ twoStep })}
                />
                <SettingRow
                  label="只允许单点登录"
                  description="打开后不能再用密码登录。"
                  checked={form.values.singleSignOn}
                  onCheckedChange={(singleSignOn) => form.set({ singleSignOn })}
                />
                <Pair>
                  <FormField form={form} name="passwordLength" label="密码最少位数" required>
                    <NumberField
                      min={8}
                      max={32}
                      value={form.values.passwordLength}
                      onValueChange={(passwordLength) => form.set({ passwordLength })}
                    />
                  </FormField>
                  <FormField form={form} name="timeout" label="多久没操作自动退出" required>
                    <SelectField
                      options={TIMEOUTS}
                      value={form.values.timeout}
                      onValueChange={(timeout) => form.set({ timeout })}
                    />
                  </FormField>
                </Pair>
              </SettingRows>
            )}
          </SaveCard>
          <Card title="访问限制">
            <SettingRows>
              {instant(
                "access",
                "limited",
                "限制登录地址",
                `只有名单里的地址可以登录，已添加 ${facts.addresses} 个。`,
              )}
              {instant("access", "mobile", "允许用手机登录", "关闭后只能在电脑上登录。")}
            </SettingRows>
          </Card>
          <Card title="危险操作">
            <ActionRow
              title="让所有人重新登录"
              description="所有设备立即退出，未保存的内容会丢失。"
            >
              <Button variant="danger" onClick={() => setSigningOut(true)}>
                全部退出
              </Button>
            </ActionRow>
          </Card>
        </>
      )}

      {section === "notices" && (
        <Card title="发给管理员的通知">
          <SettingRows>
            {instant("notices", "joining", "有人申请加入", "用邀请链接申请加入时，发一条消息。")}
            {instant(
              "notices",
              "risks",
              "登录有风险",
              "连着输错密码、在陌生的地方登录时马上通知。",
            )}
            {instant("notices", "backups", "备份没有成功", "自动备份失败时，同时发到联系邮箱。")}
          </SettingRows>
        </Card>
      )}

      {section === "data" && (
        <>
          <SaveCard
            title="自动备份"
            saved={values.backup}
            rules={BACKUP}
            onSave={save("backup")}
            onDirtyChange={setDirty}
          >
            {(form) => (
              <SettingRows>
                <SettingRow
                  label="每天自动备份"
                  description="备份时不影响使用。"
                  checked={form.values.daily}
                  onCheckedChange={(daily) => form.set({ daily })}
                />
                <Pair>
                  <FormField form={form} name="at" label="几点开始" required>
                    <SelectField
                      options={HOURS}
                      value={form.values.at}
                      onValueChange={(at) => form.set({ at })}
                      disabled={!form.values.daily}
                    />
                  </FormField>
                  <FormField form={form} name="keep" label="保留多久" required>
                    <SelectField
                      options={KEEPS}
                      value={form.values.keep}
                      onValueChange={(keep) => form.set({ keep })}
                      disabled={!form.values.daily}
                    />
                  </FormField>
                </Pair>
              </SettingRows>
            )}
          </SaveCard>
          <Card title="现在备份">
            <ActionRow
              title="备份全部数据"
              description={`上次备份：${dayText(facts.backedUp, now)}`}
            >
              <Button variant="outline" loading={backingUp} onClick={backUp}>
                立即备份
              </Button>
            </ActionRow>
          </Card>
        </>
      )}

      {section === "integrations" && (
        <Card title="连接别的系统">
          <SettingRows>
            {instant("integrations", "directory", "同步通讯录", "每天同步一次部门和成员。")}
            {instant("integrations", "push", "推送到群里", "待办和提醒同时发到指定的群。")}
            {instant("integrations", "api", "开放接口", "关闭后，用接口读取内容的程序都会停下。")}
          </SettingRows>
        </Card>
      )}

      {section === "billing" && (
        <>
          <Card
            title="现在的方案"
            actions={
              <Button variant="ghost" size="sm" onClick={onShowBills}>
                查看账单
              </Button>
            }
          >
            <DescriptionList>
              <DescriptionItem label="方案">{facts.plan.name}</DescriptionItem>
              <DescriptionItem label="成员">
                {`${facts.members} / ${facts.plan.seats} 位`}
              </DescriptionItem>
              <DescriptionItem label="到期">{facts.plan.until}</DescriptionItem>
            </DescriptionList>
          </Card>
          <SaveCard
            title="开票信息"
            saved={values.invoice}
            rules={INVOICE}
            onSave={save("invoice")}
            onDirtyChange={setDirty}
          >
            {(form) => (
              <>
                <Pair>
                  <FormField form={form} name="title" label="发票抬头" required>
                    <TextField
                      value={form.values.title}
                      onValueChange={(title) => form.set({ title })}
                    />
                  </FormField>
                  <FormField form={form} name="taxId" label="税号" required>
                    <TextField
                      value={form.values.taxId}
                      onValueChange={(taxId) => form.set({ taxId })}
                    />
                  </FormField>
                </Pair>
                <FormField form={form} name="email" label="发票发到哪个邮箱" required>
                  <TextField
                    type="email"
                    value={form.values.email}
                    onValueChange={(email) => form.set({ email })}
                  />
                </FormField>
              </>
            )}
          </SaveCard>
        </>
      )}

      <ConfirmDialog
        open={signingOut}
        onOpenChange={setSigningOut}
        type="danger"
        title="让所有人重新登录？"
        message={`${facts.members} 位成员的设备都会立即退出，正在填写、还没保存的内容会丢失。你也要重新登录。`}
        confirmLabel="全部退出"
        onConfirm={signOutAll}
      />
    </SettingsFrame>
  );
}
