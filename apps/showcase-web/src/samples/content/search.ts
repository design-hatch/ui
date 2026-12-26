import type { SearchHit, SearchKind } from "../../layouts/site-search";

const PLACES: Record<SearchKind, string> = { help: "帮助中心", docs: "文档", article: "文章" };

const hit = (kind: SearchKind, title: string, excerpt: string, place: string, href: string) => ({
  kind,
  title,
  excerpt,
  place: [PLACES[kind], place],
  href,
});

/** 前五条照抄设计稿 web-layouts.pen，后面的按同样的写法补到标签上写的数量 */
const HITS: SearchHit[] = [
  hit(
    "help",
    "邀请成员的三种方式",
    "可以用链接、邮箱，或者导入一份名单。人数多时推荐导入名单，一次最多 500 人。",
    "团队和成员",
    "/help/invite",
  ),
  hit(
    "docs",
    "邀请成员",
    "把同事拉进团队，之后就能一起编辑、分配待办。大约需要 2 分钟。",
    "开始使用",
    "/docs",
  ),
  hit(
    "help",
    "邀请成员时提示人数已满",
    "说明已经到了当前套餐的上限。升级后，正在排队的人会自动加入。",
    "付费和发票",
    "/help/full",
  ),
  hit(
    "article",
    "新同事第一天，除了邀请成员还要做什么",
    "一页纸写清项目背景、分工和眼下最要紧的事，比开会介绍更管用。",
    "协作方法",
    "/blog/first-day",
  ),
  hit(
    "help",
    "取消已经发出的邀请",
    "在成员列表里找到还没接受的人，点“撤回”，链接会立刻失效。",
    "团队和成员",
    "/help/revoke",
  ),
  hit("help", "邀请链接多久会失效", "默认 7 天，管理员可以改短。", "团队和成员", "/help/expire"),
  hit("docs", "用接口邀请成员", "传一组邮箱，一次最多 100 个。", "开放接口", "/docs/api-invite"),
  hit("help", "对方没收到邀请邮件", "先看垃圾邮件，再点“重新发送”。", "团队和成员", "/help/resend"),
  hit(
    "article",
    "怎么邀请客户一起看方案",
    "只分享一页，不用拉进团队。",
    "协作方法",
    "/blog/clients",
  ),
  hit("docs", "邀请外部访客", "访客只看得到分享给他的部分。", "成员权限", "/docs/guests"),
  hit("help", "谁可以邀请成员", "默认只有管理员，可以放开给所有人。", "团队和成员", "/help/who"),
  hit("docs", "邀请后设置权限", "按文件夹决定谁能看、谁能改。", "成员权限", "/docs/roles"),
  hit("help", "邀请时选错了角色", "在成员列表里改，马上生效。", "团队和成员", "/help/role"),
  hit("article", "一次邀请两百个人之前", "先建好小组，再分批发出。", "案例", "/blog/two-hundred"),
  hit("help", "手机上怎么邀请成员", "点头像，选择“邀请”。", "团队和成员", "/help/phone"),
  hit("docs", "邀请记录在哪里看", "审计日志里保留 180 天。", "数据和安全", "/docs/audit"),
  hit("help", "邀请的人用了别的邮箱", "让对方登录后再点一次链接。", "账号和登录", "/help/email"),
  hit("docs", "日程里邀请参加的人", "对方接受以后才算确定。", "日程", "/docs/attendees"),
  hit("help", "批量邀请的名单怎么写", "一行一个邮箱，存成表格。", "团队和成员", "/help/list"),
  hit("article", "老师怎么邀请整个教研组", "建一个组，发一条链接。", "案例", "/blog/teachers"),
  hit("help", "已经离开的人还能用邀请链接吗", "不能，需要重新邀请。", "团队和成员", "/help/left"),
  hit("docs", "用公司账号登录时的邀请", "同一个域名的人自动加入。", "安装和登录", "/docs/sso"),
  hit("help", "关掉邀请链接", "在“成员”里关掉，已加入的人不受影响。", "数据和安全", "/help/off"),
  hit("article", "先邀请三个人试一周", "人少的时候最容易改习惯。", "协作方法", "/blog/three"),
  hit(
    "help",
    "怎么重设密码",
    "在登录页点“忘记密码”，按邮件里的链接重设密码。",
    "账号和登录",
    "/help/reset",
  ),
  hit(
    "help",
    "重设密码的邮件没收到",
    "先看垃圾邮件，过一分钟再发一次。",
    "账号和登录",
    "/help/reset-mail",
  ),
  hit("help", "怎么开发票", "付款后在记录里点“开发票”，填好抬头。", "付费和发票", "/help/invoice"),
  hit("docs", "用接口开发票", "传订单编号，返回电子发票的地址。", "开放接口", "/docs/api-invoice"),
];

/** 搜索接口多半会把词拆开找，这里只备了一个例子 */
export const termsOf = (query: string) => (query === "邀请成员" ? [query, "邀请"] : [query]);

/** 标题或摘要里有就算，标出来的也是这些词 */
export function searchSite(query: string) {
  const terms = termsOf(query).map((term) => term.toLowerCase());
  const hits = HITS.filter(({ title, excerpt }) =>
    terms.some((term) => `${title}\n${excerpt}`.toLowerCase().includes(term)),
  );
  const count = (kind: SearchKind) => hits.filter((one) => one.kind === kind).length;
  return {
    hits,
    counts: { help: count("help"), docs: count("docs"), article: count("article") },
  };
}
