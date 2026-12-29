import { Link, Mail, MessageCircle, Share2 } from "lucide-react";
import { MenuItem, MenuSub } from "@/components/ui/dropdown-menu";
import type { PaletteEntry } from "./commands";

export type ShareTo = "link" | "mail" | "chat";

const PLACES = [
  { to: "link", icon: Link, label: "复制链接", name: "复制链接", spelled: "fuzhilianjie fzlj" },
  { to: "mail", icon: Mail, label: "邮件", name: "用邮件分享", spelled: "fenxiang fx youjian yj" },
  {
    to: "chat",
    icon: MessageCircle,
    label: "会话",
    name: "分享到会话",
    spelled: "fenxiangdaohuihua fxdhh",
  },
] as const;

/** 分享到哪里。工具栏的“分享”和右键菜单的下一级是同一份 */
export const ShareItems = ({ onShare }: { onShare: (to: ShareTo) => void }) =>
  PLACES.map(({ to, icon, label }) => (
    <MenuItem key={to} icon={icon} onSelect={() => onShare(to)}>
      {label}
    </MenuItem>
  ));

/** 右键菜单里的“分享到” */
export const ShareSub = ({
  onShare,
  offline = false,
}: {
  onShare: (to: ShareTo) => void;
  /** 没有连接到网络，分享不了 */
  offline?: boolean;
}) => (
  <MenuSub
    icon={Share2}
    label="分享到"
    disabled={offline}
    detail={offline ? "联网后可用" : undefined}
  >
    <ShareItems onShare={onShare} />
  </MenuSub>
);

/** 命令面板里的同样几条 */
export const shareEntries = (
  onShare: (to: ShareTo) => void,
  disabled = false,
): readonly PaletteEntry[] =>
  PLACES.map(({ to, icon, name, spelled }) => ({
    key: `share-${to}`,
    label: name,
    icon,
    keywords: spelled,
    disabled,
    onSelect: () => onShare(to),
  }));
