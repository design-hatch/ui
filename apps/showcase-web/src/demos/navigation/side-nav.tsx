import { type DocsGroup, DocsNav, DocsNavButton } from "../../layouts/docs-nav";

const GROUPS: DocsGroup[] = [
  {
    title: "开始使用",
    items: [
      { label: "快速上手", href: "#quick-start" },
      {
        label: "安装和登录",
        items: [
          { label: "电脑端", href: "#desktop" },
          { label: "手机端", href: "#mobile", current: true },
        ],
      },
      {
        label: "邀请成员",
        items: [
          { label: "用链接邀请", href: "#link-invite" },
          { label: "用邮箱邀请", href: "#mail-invite" },
        ],
      },
    ],
  },
  {
    title: "常用功能",
    items: [
      { label: "文档", href: "#docs" },
      { label: "日程", href: "#calendar" },
      { label: "报表", href: "#reports" },
    ],
  },
];

export function SideNavDemo() {
  return (
    <div className="flex gap-15">
      <DocsNav groups={GROUPS} className="w-65 shrink-0" />
      <div className="flex flex-col items-start gap-5">
        <DocsNavButton groups={GROUPS} className="ui-desktop:hidden" />
        <p className="text-ui-lg text-ui-text-secondary">
          <span className="max-ui-desktop:hidden">窗口窄到 1200 以下时，目录收进按钮。</span>
          <span className="ui-desktop:hidden">窗口宽到 1200 以上时，目录固定在左边。</span>
        </p>
      </div>
    </div>
  );
}
