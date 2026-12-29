import { useEffect, useState } from "react";
import type { Screens } from "../names";
import { InboxWindow } from "./inbox-window";

/** 打开时窗口在后面，点一下、按一下键就到前面来，和真的窗口一样 */
function InactiveInbox() {
  const [behind, setBehind] = useState(true);
  useEffect(() => {
    if (!behind) return;
    const activate = () => setBehind(false);
    const events = ["pointerdown", "keydown"] as const;
    for (const event of events) window.addEventListener(event, activate, true);
    return () => {
      for (const event of events) window.removeEventListener(event, activate, true);
    };
  }, [behind]);
  return <InboxWindow frame={behind ? { active: false } : {}} />;
}

export default {
  主窗口_双栏: () => <InboxWindow />,
  主窗口_首次加载: () => <InboxWindow loading />,
  主窗口_失去焦点: InactiveInbox,
} satisfies Screens;
