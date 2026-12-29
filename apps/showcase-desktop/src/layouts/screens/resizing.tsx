import type { Screens } from "../names";
import { InboxWindow } from "./inbox-window";

/** 和“主窗口_双栏”是同一页，只差窗口多大，大小由台子定 */
const ResizedInbox = () => <InboxWindow />;

export default {
  窗口缩放_最小: ResizedInbox,
  窗口缩放_常规: ResizedInbox,
} satisfies Screens;
