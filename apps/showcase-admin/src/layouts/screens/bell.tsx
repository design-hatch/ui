import { MessageBell } from "../message-bell";
import { layoutHref } from "../names";
import { useGo } from "./use-go";
import { useMessages } from "./use-messages";

/** 每一屏顶部栏里的铃铛 */
export function Bell({ defaultOpen }: { defaultOpen?: boolean }) {
  const go = useGo();
  return (
    <MessageBell
      {...useMessages()}
      defaultOpen={defaultOpen}
      allHref={layoutHref("消息中心_消息页")}
      onSettings={() => go("消息中心_消息页")}
    />
  );
}
