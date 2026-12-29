import { X } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { usePlatform } from "@/components/ui/platform";

/** 和浮层一样，两层影子叠在一起 */
const notificationShadow =
  "shadow-[var(--shadow-ui-lg),0_3px_10px_var(--ui-shadow-lg-color)] forced-colors:outline";

type SystemNotificationProps = {
  title: string;
  /** 最多两行 */
  body: string;
  /** 只在 Windows 上写在最上面 */
  app?: string;
  /** Windows 上的两个操作，macOS 上收在系统的菜单里 */
  actions?: readonly string[];
};

/**
 * 系统通知的预览，只在展示应用里用。真的通知由系统画，样子会不一样；
 * 应用只给标题、正文和最多两个操作，所以不登记成组件
 */
export function SystemNotification({
  title,
  body,
  app = "应用名",
  actions = ["回复", "查看"],
}: SystemNotificationProps) {
  const mac = usePlatform() === "mac";
  const box = cx("flex max-w-full bg-ui-bg-raised text-ui-sm", notificationShadow);
  const content = <p className="line-clamp-2 text-ui-text-secondary">{body}</p>;
  if (mac)
    return (
      <div className={cx(box, "w-86 items-center gap-3 rounded-ui-xl p-3")}>
        <BrandLogo />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate font-semibold text-ui-text-primary">
              {title}
            </span>
            <span className="shrink-0 text-ui-xs text-ui-text-tertiary">刚刚</span>
          </p>
          {content}
        </div>
      </div>
    );
  return (
    <div className={cx(box, "w-90 flex-col gap-3 rounded-ui-md p-4")}>
      <div className="flex items-center gap-2">
        <BrandLogo size={16} />
        <span className="min-w-0 flex-1 truncate text-ui-xs text-ui-text-secondary">{app}</span>
        <IconButton icon={X} label="关闭" size="sm" tooltip={false} />
      </div>
      <div>
        <p className="truncate font-semibold text-ui-text-primary">{title}</p>
        {content}
      </div>
      <div className="flex gap-2">
        {actions.slice(0, 2).map((action) => (
          <Button key={action} variant="secondary" className="flex-1">
            {action}
          </Button>
        ))}
      </div>
    </div>
  );
}
