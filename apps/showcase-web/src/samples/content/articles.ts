import cityNight from "../../assets/photos/city-night.jpg";
import classroom from "../../assets/photos/classroom.jpg";
import deskNotebook from "../../assets/photos/desk-notebook.jpg";
import homeDesk from "../../assets/photos/home-desk.jpg";
import laptopCharts from "../../assets/photos/laptop-charts.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";
import whiteboardNotes from "../../assets/photos/whiteboard-notes.jpg";
import type { ArticleSummary } from "../../layouts/blocks/article-card";

// 文章列表，照抄设计稿 web-layouts.pen
export const CATEGORIES = ["协作方法", "远程办公", "产品动态", "案例"];

export const ARTICLES: ArticleSummary[] = [
  {
    href: "/blog/weekly-meeting",
    title: "把每周例会缩短到 20 分钟的三个做法",
    description: "会前写清要决定的事，会上只讨论有分歧的部分，其余在文档里确认。",
    category: "协作方法",
    author: "林晓",
    date: "12月18日",
    dateTime: "2026-12-18",
    minutes: 6,
    photo: teamMeeting,
  },
  {
    href: "/blog/export-to-table",
    title: "文档可以导出为表格了",
    description: "选好需要的列，几秒钟就能拿到文件，团队版和企业版可以用。",
    category: "产品动态",
    author: "周宁",
    date: "12月18日",
    dateTime: "2026-12-18",
    minutes: 2,
    photo: laptopCharts,
  },
  {
    href: "/blog/writing-apart",
    title: "不在一个城市，怎么一起写方案",
    description: "先各写各的，再合并成一份，比一起对着同一块屏幕省力得多。",
    category: "远程办公",
    author: "许然",
    date: "12月11日",
    dateTime: "2026-12-11",
    minutes: 5,
    photo: homeDesk,
  },
  {
    href: "/blog/four-campuses",
    title: "四个校区怎么共用一套课件",
    description: "改一次，所有老师都能看到最新的版本，备课时间少了一半。",
    category: "案例",
    author: "周宁",
    date: "12月4日",
    dateTime: "2026-12-04",
    minutes: 8,
    photo: classroom,
  },
  {
    href: "/blog/first-day",
    title: "新同事第一天该看什么",
    description: "一页纸写清项目背景、分工和眼下最要紧的事，比开会介绍更管用。",
    category: "协作方法",
    author: "沈一帆",
    date: "11月27日",
    dateTime: "2026-11-27",
    minutes: 4,
    photo: deskNotebook,
  },
  {
    href: "/blog/time-zones",
    title: "跨时区开会的四条约定",
    description: "轮流迁就时间，会后当天发出纪要，没赶上的人也能接着往下做。",
    category: "远程办公",
    author: "林晓",
    date: "11月20日",
    dateTime: "2026-11-20",
    minutes: 5,
    photo: cityNight,
  },
  {
    href: "/blog/todo-size",
    title: "待办写到多细才合适",
    description: "一件事、一个人、一个日期，写到对方能直接动手为止。",
    category: "协作方法",
    author: "许然",
    date: "11月13日",
    dateTime: "2026-11-13",
    minutes: 3,
    photo: whiteboardNotes,
  },
];

/** 只备了七篇，全部文章的后几页换个顺序再用一遍。分类里的一页就放完了 */
export function articlesOn(category: string | undefined, page: number) {
  if (category) {
    const own = ARTICLES.filter((article) => article.category === category);
    return { articles: page === 1 ? own : [], pageCount: 1 };
  }
  const start = (page - 1) % ARTICLES.length;
  const turned = [...ARTICLES.slice(start), ...ARTICLES.slice(0, start)];
  return { articles: page === 1 ? turned : turned.slice(0, 6), pageCount: 12 };
}
