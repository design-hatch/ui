import {
  Calendar,
  ChartColumn,
  FileText,
  Kanban,
  Mail,
  MessageCircle,
  Plug,
  Rss,
  Workflow,
} from "lucide-react";
import type { NavAction, NavEntry } from "@/components/ui/site-header";
import type { SiteFooterProps } from "@/components/ui/site-footer";
import meetingTable from "../assets/photos/meeting-table.jpg";
import type { CallToActionProps } from "../layouts/blocks/call-to-action";

// 示例网站各页共用的内容，照抄设计稿 web-layouts.pen
export const BRAND = "品牌名";
export const START: NavAction = { label: "免费开始", href: "/sign-up" };
export const LOGIN: NavAction = { label: "登录", href: "/login" };
export const TRIAL = "免费试用 14 天，不需要绑定付款方式";

export const ENTRIES: NavEntry[] = [
  {
    label: "产品",
    menu: {
      groups: [
        {
          title: "协作",
          links: [
            {
              label: "文档协作",
              description: "一起编辑，改动实时同步",
              href: "/features#editing",
              icon: <FileText />,
            },
            {
              label: "项目进度",
              description: "每件事谁在做，一眼看清",
              href: "/features#progress",
              icon: <Kanban />,
            },
            {
              label: "日程安排",
              description: "合并每个人的空闲时间",
              href: "/features#schedule",
              icon: <Calendar />,
            },
          ],
        },
        {
          title: "扩展",
          links: [
            {
              label: "数据报表",
              description: "常用指标自动更新",
              href: "/reports",
              icon: <ChartColumn />,
            },
            {
              label: "自动流程",
              description: "重复的步骤交给它",
              href: "/automation",
              icon: <Workflow />,
            },
            {
              label: "开放接口",
              description: "和现有系统连起来",
              href: "/api",
              icon: <Plug />,
            },
          ],
        },
      ],
      feature: {
        image: <img src={meetingTable} alt="" />,
        title: "新功能：自动整理会议记录",
        description: "开完会就有要点和待办",
        href: "/meeting-notes",
      },
    },
  },
  {
    label: "解决方案",
    menu: {
      groups: [
        {
          links: [
            { label: "小团队", description: "十个人以内，直接上手", href: "/small-teams" },
            { label: "设计团队", description: "稿子和意见放在一起", href: "/design-teams" },
            { label: "教育", description: "备课、排课和教研", href: "/education" },
            { label: "远程办公", description: "不在一处也能跟上进度", href: "/remote" },
          ],
        },
      ],
    },
  },
  { label: "价格", href: "/pricing" },
  { label: "文档", href: "/docs" },
  { label: "关于", href: "/about" },
];

/** 正在看某一页时的入口，那一页和它所在的一级入口都标出来。写一级入口的名称也可以 */
export const entriesAt = (page: string): NavEntry[] =>
  ENTRIES.map((entry) => {
    if (!entry.menu) return { ...entry, current: entry.label === page };
    const groups = entry.menu.groups.map((group) => ({
      ...group,
      links: group.links.map((link) => ({ ...link, current: link.label === page })),
    }));
    return {
      ...entry,
      current:
        entry.label === page || groups.some(({ links }) => links.some(({ current }) => current)),
      menu: { ...entry.menu, groups },
    };
  });

const link = (label: string, href: string) => ({ label, href });

export const FOOTER: SiteFooterProps = {
  brand: BRAND,
  description: "让团队把事情说清楚、做完整。",
  socials: [
    { label: "社区", href: "/community", icon: <MessageCircle /> },
    { label: "RSS 订阅", href: "/rss", icon: <Rss /> },
    { label: "发邮件", href: "/mail", icon: <Mail /> },
  ],
  groups: [
    {
      title: "产品",
      links: [
        link("文档协作", "/features#editing"),
        link("项目进度", "/features#progress"),
        link("日程安排", "/features#schedule"),
        link("价格", "/pricing"),
        link("更新日志", "/changelog"),
      ],
    },
    {
      title: "解决方案",
      links: [
        link("小团队", "/small-teams"),
        link("设计团队", "/design-teams"),
        link("教育", "/education"),
        link("远程办公", "/remote"),
      ],
    },
    {
      title: "支持",
      links: [
        link("帮助中心", "/help"),
        link("开发文档", "/docs"),
        link("服务状态", "/status"),
        link("联系我们", "/contact"),
      ],
    },
    {
      title: "公司",
      links: [link("关于", "/about"), link("加入我们", "/jobs"), link("媒体资源", "/press")],
    },
  ],
  copyright: `© 2026 ${BRAND}`,
  legal: [
    link("隐私政策", "/privacy"),
    link("服务条款", "/terms"),
    link("Cookie 设置", "/cookies"),
  ],
  language: {
    current: "zh-CN",
    options: [
      { label: "简体中文", lang: "zh-CN", href: "#" },
      { label: "English", lang: "en", href: "#" },
    ],
  },
};

/** 精简的页脚：只有一行，用在搜索、登录这类页面 */
export const SHORT_FOOTER: SiteFooterProps = { copyright: FOOTER.copyright, legal: FOOTER.legal };

/** 每页最后的行动引导 */
export const CLOSING: CallToActionProps = {
  title: (
    <>
      今天就把下一次
      <br className="ui-tablet:hidden" />
      会议写成文档
    </>
  ),
  description: `${TRIAL}。`,
  action: START,
};
