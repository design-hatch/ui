import type { Screens } from "../names";
import { InboxWindow } from "./inbox-window";

export default {
  系统差异_macOS: () => <InboxWindow />,
  系统差异_Windows: () => <InboxWindow />,
} satisfies Screens;
