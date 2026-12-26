import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function EmptyStateDemo() {
  return (["md", "sm"] as const).map((size) => {
    const small = size === "sm" ? "sm" : undefined;
    return (
      <div key={size} className="flex flex-wrap gap-4">
        <EmptyState size={size} action={<Button size={small}>新建</Button>} />
        <EmptyState
          type="noresult"
          size={size}
          action={
            <Button variant="outline" size={small}>
              清空筛选
            </Button>
          }
        />
        <EmptyState
          type="error"
          size={size}
          action={
            <Button variant="outline" size={small}>
              重试
            </Button>
          }
        />
        <EmptyState
          type="forbidden"
          size={size}
          action={
            <Button variant="outline" size={small}>
              申请权限
            </Button>
          }
        />
      </div>
    );
  });
}
