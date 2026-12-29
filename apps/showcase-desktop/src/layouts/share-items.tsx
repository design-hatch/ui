import { Link, Mail, MessageCircle, Share2 } from "lucide-react";
import { MenuItem, MenuSub } from "@/components/ui/dropdown-menu";

export type ShareTo = "link" | "mail" | "chat";

/** 分享到哪里。工具栏的“分享”和右键菜单的下一级是同一份 */
export const ShareItems = ({ onShare }: { onShare: (to: ShareTo) => void }) => (
  <>
    <MenuItem icon={Link} onSelect={() => onShare("link")}>
      复制链接
    </MenuItem>
    <MenuItem icon={Mail} onSelect={() => onShare("mail")}>
      邮件
    </MenuItem>
    <MenuItem icon={MessageCircle} onSelect={() => onShare("chat")}>
      会话
    </MenuItem>
  </>
);

/** 右键菜单里的“分享到” */
export const ShareSub = ({ onShare }: { onShare: (to: ShareTo) => void }) => (
  <MenuSub icon={Share2} label="分享到">
    <ShareItems onShare={onShare} />
  </MenuSub>
);
