import { Button } from "@/components/ui/button";
import { PageStatus } from "@/components/ui/page-status";

const back = <Button variant="outline">返回上一页</Button>;

export function PageStatusDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      <PageStatus
        type="forbidden"
        actions={
          <>
            <Button>申请权限</Button>
            {back}
          </>
        }
      />
      <PageStatus
        type="notfound"
        actions={
          <>
            <Button>返回首页</Button>
            {back}
          </>
        }
      />
      <PageStatus
        type="servererror"
        actions={
          <>
            <Button>重试</Button>
            <Button variant="outline">返回首页</Button>
          </>
        }
      />
      <PageStatus type="offline" actions={<Button>重试</Button>} />
      <PageStatus
        type="maintenance"
        description="预计 14:30 恢复，数据不受影响。"
        actions={<Button>刷新</Button>}
      />
      <PageStatus type="expired" actions={<Button>重新登录</Button>} />
      <PageStatus
        type="notfound"
        title="换成项目自己的插画"
        description="圆底放大到 160，插画占 144。"
        illustration={
          <svg viewBox="0 0 144 144" className="text-ui-brand-text">
            <path
              d="M36 104V44h28l8 10h36v50z"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </svg>
        }
        actions={<Button>返回首页</Button>}
      />
    </div>
  );
}
