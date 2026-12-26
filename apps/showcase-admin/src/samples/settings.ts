import type { OrgFacts, OrgSettingsValues } from "../layouts/org-settings";
import type { ProfileValues } from "../layouts/profile-settings";
import type { Device } from "../layouts/signed-devices";
import { ACCOUNT } from "./account";
import { PEOPLE } from "./people";

/** 设置里都是示例值：邮箱用 example.com，手机号、税号都不是真的 */
export const ORG_SETTINGS: OrgSettingsValues = {
  basic: {
    name: "组织名称",
    email: "admin@example.com",
    timeZone: "北京时间（UTC+8）",
    currency: "人民币（¥）",
  },
  signIn: { twoStep: true, singleSignOn: false, passwordLength: 8, timeout: "30 分钟" },
  access: { limited: true, mobile: true },
  notices: { joining: true, risks: true, backups: false },
  backup: { daily: true, at: "02:00", keep: "30 天" },
  integrations: { directory: true, push: false, api: true },
  invoice: { title: "组织名称", taxId: "000000000000000000", email: "finance@example.com" },
};

export const ORG_FACTS: OrgFacts = {
  members: PEOPLE.length,
  addresses: 3,
  backedUp: "2026-12-23 02:00",
  plan: { name: "专业版", seats: 200, until: "2027-06-30" },
};

export const PROFILE: ProfileValues = {
  profile: { name: ACCOUNT.name, title: "产品经理", phone: "138 0000 0000" },
  security: { twoStep: true },
  notices: { todos: true, mentions: true, weekly: false },
  locale: { language: "简体中文", dates: "2026-12-23", weekStart: "星期一" },
};

export const DEVICES: readonly Device[] = [
  { id: "mac", name: "Mac 上的浏览器", type: "laptop", place: "上海" },
  { id: "phone", name: "手机", type: "phone", place: "上海", used: "2026-12-23 08:12" },
  {
    id: "windows",
    name: "Windows 上的浏览器",
    type: "desktop",
    place: "北京",
    used: "2026-12-15 19:20",
  },
];
