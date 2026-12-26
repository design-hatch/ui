import { Callout } from "@/components/ui/callout";
import { Link } from "@/components/ui/link";

export function CalloutDemo() {
  return (
    <div className="flex max-w-180 flex-col gap-6">
      <Callout title="开始之前">需要先有一个账号，并且是所在团队的管理员。</Callout>
      <Callout tone="success" title="小技巧">
        按住 Shift 可以一次选中多个文件。
      </Callout>
      <Callout tone="warning" title="会影响其他成员">
        修改权限后立即生效，正在编辑的人可能会被退出。
      </Callout>
      <Callout tone="error" title="无法恢复">
        删除团队后，所有文件会永久清除。请先<Link href="#callout">导出备份</Link>。
      </Callout>
    </div>
  );
}
