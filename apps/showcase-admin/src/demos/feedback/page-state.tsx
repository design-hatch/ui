import { FileSearch, Lock, LogIn, ServerCrash, WifiOff, Wrench } from "lucide-react";
import { Button } from "@ui/admin/button";
import { PageState } from "@ui/admin/page-state";
import { LoadFailed, NoContent, NoPermission, NoResult } from "../../components/page-states";

const back = <Button variant="outline">返回上一页</Button>;

/** 占位的插画，换成项目自己的 */
const picture = (
  <svg viewBox="0 0 104 104" className="size-26">
    <path
      d="M26 76V32h20l6 8h26v36z"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  </svg>
);

export function PageStateDemo() {
  return (
    <>
      {(["md", "sm"] as const).map((size) => {
        const small = size === "sm" ? "sm" : undefined;
        const outline = (label: string) => (
          <Button variant="outline" size={small}>
            {label}
          </Button>
        );
        return (
          <div key={size} className="flex flex-wrap gap-4 *:mx-0">
            <NoContent size={size} actions={<Button size={small}>新建</Button>} />
            <NoResult size={size} actions={outline("清空筛选")} />
            <LoadFailed size={size} actions={outline("重试")} />
            <NoPermission size={size} actions={outline("申请权限")} />
          </div>
        );
      })}
      <PageState
        icon={picture}
        title="换成项目自己的插画"
        description="圆底放大到 120，插画占 104。"
        actions={<Button>新建</Button>}
        className="mx-0"
      />
      <div className="flex flex-wrap gap-4 *:mx-0">
        <PageState
          size="lg"
          icon={Lock}
          title="你没有查看这个页面的权限"
          description="需要查看时，向管理员申请权限。"
          actions={
            <>
              <Button>申请权限</Button>
              {back}
            </>
          }
        />
        <PageState
          size="lg"
          icon={FileSearch}
          title="找不到这个页面"
          description="链接可能写错了，或者内容已经被删除。"
          actions={
            <>
              <Button>返回首页</Button>
              {back}
            </>
          }
        />
        <PageState
          size="lg"
          tone="error"
          icon={ServerCrash}
          title="页面出错了"
          description="已经记录了这个问题，稍后重试。"
          actions={
            <>
              <Button>重试</Button>
              <Button variant="outline">返回首页</Button>
            </>
          }
        />
        <PageState
          size="lg"
          icon={WifiOff}
          title="网络断开了"
          description="检查网络，连上后会自动刷新。"
          actions={<Button>重试</Button>}
        />
        <PageState
          size="lg"
          icon={Wrench}
          title="正在维护"
          description="预计 14:30 恢复，数据不受影响。"
          actions={<Button>刷新</Button>}
        />
        <PageState
          size="lg"
          icon={LogIn}
          title="登录已过期"
          description="重新登录后会回到这个页面。"
          actions={<Button>重新登录</Button>}
        />
      </div>
    </>
  );
}
