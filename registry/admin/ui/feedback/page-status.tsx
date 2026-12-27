import { FileSearch, Lock, LogIn, ServerCrash, WifiOff, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import { cx, type IconComponent } from "@/components/ui/lib";

const TYPES = {
  forbidden: {
    icon: Lock,
    title: "你没有查看这个页面的权限",
    description: "需要查看时，向管理员申请权限。",
  },
  notfound: {
    icon: FileSearch,
    title: "找不到这个页面",
    description: "链接可能写错了，或者内容已经被删除。",
  },
  servererror: {
    icon: ServerCrash,
    title: "页面出错了",
    description: "已经记录了这个问题，稍后重试。",
  },
  offline: {
    icon: WifiOff,
    title: "网络断开了",
    description: "检查网络，连上后会自动刷新。",
  },
  maintenance: { icon: Wrench, title: "正在维护", description: "稍后再来，数据不受影响。" },
  expired: { icon: LogIn, title: "登录已过期", description: "重新登录后会回到这个页面。" },
};

export type PageStatusProps = {
  type: keyof typeof TYPES;
  /** 不传时用各类型默认的 */
  title?: string;
  /** 能写具体的就写具体的：缺哪项权限、找谁申请，几点恢复，出错的编号 */
  description?: ReactNode;
  icon?: IconComponent;
  /** 项目自己的插画，代替图标，占 144×144，例如 <img src="…" alt="" /> */
  illustration?: ReactNode;
  /** 下一步：主要按钮在前，另一个用描边按钮 */
  actions?: ReactNode;
  className?: string;
};

/**
 * 整页状态 PageStatus：整个页面打不开时放在内容区，菜单和顶部栏照常留着。
 * 只有一块内容出问题时用空状态 EmptyState
 */
export function PageStatus({
  type,
  title = TYPES[type].title,
  description = TYPES[type].description,
  icon,
  illustration,
  actions,
  className,
}: PageStatusProps) {
  const Icon = icon ?? TYPES[type].icon;
  return (
    <div
      className={cx(
        "flex min-h-90 w-120 max-w-full flex-col items-center justify-center gap-6 text-center",
        className,
      )}
    >
      <span
        className={cx(
          "flex shrink-0 items-center justify-center rounded-ui-full",
          illustration
            ? "size-40 bg-ui-brand-muted *:size-36"
            : cx(
                "size-20",
                type === "servererror"
                  ? "bg-ui-error-subtle text-ui-error-text"
                  : "bg-ui-brand-muted text-ui-brand-text",
              ),
        )}
      >
        {illustration ?? <Icon size={32} />}
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-ui-2xl font-semibold text-ui-text-primary">{title}</h1>
        <p className="text-ui-md text-ui-text-secondary">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}
