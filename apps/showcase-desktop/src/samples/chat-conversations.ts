import type { ChatMessage, Conversation } from "../layouts/chat";
import { KB } from "../layouts/file-size";
import type { Draft } from "../layouts/use-chat";
import { ME } from "./people";

const TODAY = "2026-12-23";
const say = (id: string, who: string, at: string, text: string): ChatMessage => ({
  id,
  who,
  at,
  text,
  ...(who === ME.name && { mine: true, read: true }),
});

const GROUP = "market";
const MARKET_MEMBERS = [ME.name, "李四", "王五", "赵六", "孙七"];

const OTHERS: readonly Conversation[] = [
  {
    id: "li",
    name: "李四",
    messages: [
      say("li-1", ME.name, `${TODAY} 13:02`, "上次活动的照片还在吗？"),
      say("li-2", "李四", `${TODAY} 13:05`, "照片发你了"),
    ],
  },
  {
    id: "wang",
    name: "王五",
    messages: [
      say("wang-1", ME.name, `${TODAY} 11:36`, "万一下雨，摊位那边有没有雨棚？"),
      say("wang-2", "王五", `${TODAY} 11:40`, "雨棚我去问一下"),
    ],
  },
  {
    id: "zhao",
    name: "赵六",
    messages: [say("zhao-1", "赵六", `${TODAY} 10:12`, "雨天的备用场地找到了")],
  },
  {
    id: "books",
    name: "旧书交换",
    members: [ME.name, "李四", "周八"],
    messages: [
      { ...say("books-1", "周八", "2026-12-22 16:35", "周八加入了旧书交换"), system: true },
      say("books-2", "周八", "2026-12-22 16:41", "带了十本过来"),
    ],
  },
  {
    id: "sun",
    name: "孙七",
    messages: [
      say("sun-1", ME.name, "2026-12-22 10:08", "合影在共享文件夹里，你看看收到没有。"),
      say("sun-2", "孙七", "2026-12-22 10:15", "谢谢，已经收到"),
    ],
  },
  {
    id: "reading",
    name: "读书小组",
    members: [ME.name, "赵六", "孙七", "周八"],
    messages: [say("reading-1", ME.name, "2026-12-20 20:10", "这周读第三章")],
  },
];

const FIRST = say("market-1", "李四", `${TODAY} 14:20`, "会议记录整理好了，你看看有没有遗漏。");
const MINE = say("market-3", ME.name, `${TODAY} 14:22`, "收到，我下午看完回复你。");
const ASK = say("market-4", "王五", `${TODAY} 14:26`, "场地下午三点能进去看，谁有空一起去？");
const COMING = say("market-5", ME.name, `${TODAY} 14:27`, "我可以，两点五十在街角见。");

const withMarket = (messages: readonly ChatMessage[]): readonly Conversation[] => [
  { id: GROUP, name: "市集筹备组", members: MARKET_MEMBERS, messages },
  ...OTHERS,
];

/** 设计稿“会话_聊天” */
export const CONVERSATIONS = withMarket([
  FIRST,
  {
    id: "market-2",
    who: "李四",
    at: `${TODAY} 14:20`,
    file: { name: "会议记录.md", bytes: 86 * KB },
  },
  MINE,
  ASK,
  COMING,
  say("market-6", "李四", `${TODAY} 14:29`, "我也去，顺便量一下通道的宽度。"),
]);

/** 设计稿“会话_连接中断”：一条没发出去，一条还在排队 */
export const CONVERSATIONS_OFFLINE = withMarket([
  FIRST,
  MINE,
  ASK,
  { ...COMING, at: `${TODAY} 14:29`, read: false, state: "failed" },
  {
    ...say("market-7", ME.name, `${TODAY} 14:30`, "要不要带卷尺？"),
    read: false,
    state: "sending",
  },
]);

export const SELECTED_CONVERSATION = GROUP;
export const DRAFTS: Readonly<Record<string, Draft>> = {
  [GROUP]: { text: "好的，到了先在群里说一声", files: [] },
};

/** 假装对方会回一句 */
export const REPLIES: readonly string[] = ["好的", "收到", "没问题，我来准备", "行，到时候见"];
