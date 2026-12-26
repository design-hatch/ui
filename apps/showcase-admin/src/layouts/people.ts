import { emailError } from "./email.ts";
import { matchesPerson } from "./members.ts";

// 整个组织的成员，不依赖界面，测试直接加载这个文件。部门里的成员在 members.ts

export type OrgPerson = {
  id: string;
  /** 待加入的还不知道姓名，是空的 */
  name: string;
  email: string;
  department: string;
  role: string;
  state: "启用" | "停用" | "待加入";
  /** 上次登录，写成 2026-12-23 14:30。待加入的没有 */
  seen?: string;
  /** 哪时邀请的，只有待加入的有 */
  invited?: string;
};

/** 能管理整个组织的那个角色 */
export const ADMIN = "管理员";

/** 写在话里的名字：待加入的写邮箱 */
export const calledOf = ({ name, email }: OrgPerson) => name || email;

export type PeopleFilter = {
  show: "all" | "pending" | "stopped";
  keyword: string;
  department: string;
  role: string;
};
/** 部门和角色不限时写这个 */
export const ANY = "all";
export const NO_FILTER: PeopleFilter = { show: "all", keyword: "", department: ANY, role: ANY };

export const isShown = ({ state }: OrgPerson, show: PeopleFilter["show"]) =>
  show === "all" || state === (show === "pending" ? "待加入" : "停用");

export const matchesFilter = (
  person: OrgPerson,
  { show, keyword, department, role }: PeopleFilter,
) =>
  isShown(person, show) &&
  (department === ANY || person.department === department) &&
  (role === ANY || person.role === role) &&
  matchesPerson(person, keyword);

/**
 * 这几位要停用、移除或者换成别的角色，行不行。不行时返回原因。
 * verb 是做什么，例如“停用”；leaving 是已经点了、接口还没回来的几位：不能算他们还管得了
 */
export function leavingError(
  people: readonly OrgPerson[],
  targets: readonly OrgPerson[],
  { me, verb, leaving }: { me: string; verb: string; leaving: ReadonlySet<string> },
): string | undefined {
  const ids = new Set(targets.map(({ id }) => id));
  if (ids.has(me)) return `不能${verb}自己，请让别的管理员来做`;
  const isAdmin = ({ role, state }: OrgPerson) => role === ADMIN && state === "启用";
  // 动的几位里没有管理员，怎么动都不影响
  if (!targets.some(isAdmin)) return undefined;
  const left = people.some(
    (person) => isAdmin(person) && !ids.has(person.id) && !leaving.has(person.id),
  );
  return left ? undefined : "至少要留一位管理员，先把别人设为管理员";
}

/** 一次最多邀请几位 */
export const INVITE_MAX = 50;

const same = (email: string) => email.trim().toLowerCase();
const personOf = (people: readonly OrgPerson[], email: string) =>
  people.find((person) => same(person.email) === same(email));

/** 大小写不同的算同一个，留先写的 */
export function tidyEmails(emails: readonly string[]): { emails: string[]; repeated: string[] } {
  const kept = new Map<string, string>();
  const repeated: string[] = [];
  for (const email of emails) {
    if (kept.has(same(email))) repeated.push(email);
    else kept.set(same(email), email);
  }
  return { emails: [...kept.values()], repeated };
}

/** 这个邮箱能不能发邀请 */
export const canInvite = (people: readonly OrgPerson[], email: string) =>
  !emailError(email) && !personOf(people, email);

/** 填好的一串邮箱哪里不对，一次说一件，写怎么改。没有问题时是 undefined */
export function inviteError(
  people: readonly OrgPerson[],
  emails: readonly string[],
): string | undefined {
  if (emails.length === 0) return "请输入邮箱";
  const wrong = emails.filter((email) => emailError(email));
  if (wrong.length > 0)
    return wrong.length === 1
      ? `“${wrong[0]}”不完整，请改成 name@example.com 这样`
      : `有 ${wrong.length} 个邮箱不完整，请改好或去掉红色的`;
  const known = emails.flatMap((email) => personOf(people, email) ?? []);
  const [first] = known;
  if (first && known.length === 1)
    return first.state === "待加入"
      ? `“${first.email}”已经邀请过了，可以在“待加入”里重新发送`
      : `“${first.email}”已经是成员了，请去掉`;
  if (known.length > 1) return `有 ${known.length} 位已经是成员或邀请过了，请去掉红色的`;
  if (emails.length > INVITE_MAX)
    return `一次最多邀请 ${INVITE_MAX} 位，请去掉 ${emails.length - INVITE_MAX} 位`;
  return undefined;
}
