import { useEffect } from "react";
import type { Screens } from "../names";
import { useKept } from "../use-kept";
import { idsOf, InboxWindow } from "./inbox-window";

/** 菜单的左上角离那一行多远，照设计稿 */
const POINT = { x: 104, y: 22 };

/** 替人在这一行上点一下右键，后退回来时不再点 */
function useRightClick(id: string | undefined) {
  const [done, setDone] = useKept("right-click", false);
  useEffect(() => {
    if (done || !id) return;
    let frame = 0;
    // 表格量好大小才画出行来
    const look = () => {
      const row = document.querySelector(`[data-key="${id}"]`);
      if (!row) {
        frame = requestAnimationFrame(look);
        return;
      }
      setDone(true);
      const { left, top } = row.getBoundingClientRect();
      row.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          button: 2,
          clientX: left + POINT.x,
          clientY: top + POINT.y,
        }),
      );
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [done, id, setDone]);
}

const BUDGET = idsOf("预算表");

function RightClicked() {
  useRightClick(BUDGET[0]);
  return <InboxWindow selected={BUDGET} />;
}

const FIRST_THREE = idsOf("项目计划", "会议记录", "预算表");

export default {
  内容_批量选择: () => <InboxWindow selected={FIRST_THREE} />,
  内容_右键菜单: RightClicked,
} satisfies Screens;
