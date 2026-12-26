import { HandHeart, MessageCircle, ShieldCheck } from "lucide-react";
import { Image } from "@/components/ui/image";
import type { TeamMemberProps } from "@/components/ui/team-member";
import portrait1 from "../../assets/photos/portrait-01.jpg";
import portrait2 from "../../assets/photos/portrait-02.jpg";
import portrait3 from "../../assets/photos/portrait-03.jpg";
import portrait4 from "../../assets/photos/portrait-04.jpg";
import sofa from "../../assets/photos/team-sofa.jpg";

// 关于页的内容，照抄设计稿 web-layouts.pen
export const TEAM_PHOTO = (
  <Image ratio="fill">
    <img src={sofa} alt="八个同事围坐在客厅的沙发上聊天" />
  </Image>
);

export const STORY = [
  "我们以前也在几个群、三张表格和一堆会议之间来回找信息。后来发现，问题不在人不够努力，而在事情没有写在一个地方。",
  "所以我们做了这个工具：讨论、决定和待办放在同一份文档里，谁都能随时翻到。它不追求功能最多，只求让人少操一点心。",
];

export const INTRO = "我们是一支 40 人的小团队，2021 年开始做这件事。";

export const VALUES = {
  title: "我们看重的三件事",
  items: [
    {
      icon: <MessageCircle />,
      title: "说人话",
      description: "能用一句话说清楚的，不写成一页。",
    },
    { icon: <HandHeart />, title: "替别人省事", description: "多想一步，让接手的人少问一句。" },
    { icon: <ShieldCheck />, title: "说到做到", description: "答应了的时间和价格，不随便改。" },
  ],
};

const member = (name: string, role: string, src: string): TeamMemberProps => ({
  name,
  role,
  image: (
    <Image ratio="fill">
      <img src={src} alt="" />
    </Image>
  ),
});

export const TEAM = [
  member("林晓", "产品设计", portrait1),
  member("许然", "工程", portrait2),
  member("周宁", "客户成功", portrait3),
  member("沈一帆", "运营", portrait4),
];

export const JOBS = {
  description: "产品、工程和客户成功都在招人，可以远程。",
  label: "看看招聘岗位",
  href: "/jobs",
};
