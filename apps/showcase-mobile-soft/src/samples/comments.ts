import { type Comment, ME, type Thread } from "../layouts/comments";

/** 按最热排；倒过来正好是最新 */
const COMMENTS: readonly Comment[] = [
  {
    id: "lin",
    name: "小林",
    text: "江边那段有点晒，记得带帽子。",
    time: "昨天 18:20",
    liked: true,
    likes: 13,
    replies: [
      { id: "1", name: ME, text: "好的，谢谢提醒！" },
      { id: "2", name: "小周", text: "我多带两顶，可以借。" },
      { id: "3", name: "李四", text: "我多带一顶，不用买。" },
      { id: "4", name: "王五", text: "收到。" },
      { id: "5", name: "赵六", text: "周末见。" },
    ],
  },
  {
    id: "yue",
    name: "阿月",
    text: "集合点在公园东门，找蓝色的旗子。",
    time: "昨天 19:02",
    author: "发起人",
    likes: 8,
    replies: [],
  },
  {
    id: "chen",
    name: "老陈",
    text: "第一次参加，8 公里要走多久？",
    time: "昨天 20:15",
    likes: 3,
    replies: [],
  },
  {
    id: "zhou",
    name: "小周",
    text: "有人从城西过来吗？可以一起拼车。",
    time: "今天 08:10",
    likes: 1,
    replies: [],
  },
  // “互动_举报”里被举报的那条，画板上没露出来
  {
    id: "spam",
    name: "用户 8632",
    text: "加我领优惠券，名额不多",
    time: "今天 09:12",
    likes: 0,
    replies: [],
  },
];

export const THREAD: Thread = { comments: COMMENTS, mine: [], total: 128, blocked: [] };
