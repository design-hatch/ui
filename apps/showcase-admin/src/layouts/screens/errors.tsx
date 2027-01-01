import { useRef } from "react";
import { toast } from "@ui/admin/toast";
import empty from "../../assets/illustrations/empty.png";
import forbidden from "../../assets/illustrations/forbidden.png";
import notFound from "../../assets/illustrations/not-found.png";
import serverError from "../../assets/illustrations/server-error.png";
import { wait } from "../attempt";
import { ContentEmpty } from "../content-empty";
import { Forbidden } from "../forbidden";
import type { Screens } from "../names";
import { PageNotFound } from "../page-not-found";
import { ServerError } from "../server-error";
import { HOME } from "./home";
import { inFrame } from "./in-frame";
import { noResultScreen } from "./no-result";
import { partlyFailed } from "./overviews";
import { useBack } from "./use-back";
import { useGo } from "./use-go";

/** 旁边的文字已经说清楚了，插画不用读屏念 */
const picture = (src: string, className = "size-36") => (
  <img src={src} alt="" className={className} />
);

function ContentEmptyScreen() {
  const go = useGo();
  return (
    <ContentEmpty
      illustration={picture(empty, "size-26")}
      onCreate={() => go("表单_单页")}
      onImport={() => toast.text("这里还没做")}
    />
  );
}

function ForbiddenScreen() {
  const back = useBack();
  return (
    <Forbidden
      illustration={picture(forbidden)}
      page="财务报表"
      approver="管理员张三"
      onRequest={async () => {
        await wait();
        return undefined;
      }}
      onBack={back}
    />
  );
}

function PageNotFoundScreen() {
  const go = useGo();
  const back = useBack();
  return <PageNotFound illustration={picture(notFound)} onHome={() => go(HOME)} onBack={back} />;
}

function ServerErrorScreen() {
  const go = useGo();
  const retried = useRef(false);
  return (
    <ServerError
      illustration={picture(serverError)}
      code="E-20261223-1430"
      onRetry={async () => {
        await wait();
        // 示例里第一次还是不行，第二次就好了
        if (!retried.current) {
          retried.current = true;
          return "还是没有打开，请稍后再试";
        }
        go("列表_表格");
      }}
      onHome={() => go(HOME)}
    />
  );
}

export const ERRORS = {
  异常_空状态: () => inFrame(<ContentEmptyScreen />),
  异常_没有结果: noResultScreen,
  异常_局部加载失败: partlyFailed,
  异常_无权限: () =>
    inFrame(<ForbiddenScreen />, {
      current: "reports",
      crumbs: [{ label: "报表" }, { label: "财务报表" }],
    }),
  异常_页面不存在: () =>
    inFrame(<PageNotFoundScreen />, { current: "", crumbs: [{ label: "找不到页面" }] }),
  异常_服务出错: () =>
    inFrame(<ServerErrorScreen />, { current: "", crumbs: [{ label: "出错了" }] }),
} satisfies Screens;
