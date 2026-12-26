import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function EmptyStateDemo() {
  return (
    <>
      {(["md", "sm"] as const).map((size) => {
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
      })}
      <EmptyState
        title="换成项目自己的插画"
        description="圆底放大到 120，插画占 104。"
        illustration={
          <svg viewBox="0 0 104 104" className="text-ui-brand-text">
            <path
              d="M26 76V32h20l6 8h26v36z"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        }
        action={<Button>新建</Button>}
      />
    </>
  );
}
