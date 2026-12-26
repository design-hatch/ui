import { Bell } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { toast } from "@/components/ui/toast";

/** 顶部栏的铃铛，点开是最近几条消息 */
export function MessageBell() {
  return (
    <IconButton
      icon={Bell}
      label="通知"
      tooltip="bottom"
      dot
      onClick={() => toast.text("这里还没做")}
    />
  );
}
