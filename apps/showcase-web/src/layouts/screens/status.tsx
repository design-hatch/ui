import { Button } from "@ui/web/button";
import empty from "../../assets/illustrations/empty.png";
import forbidden from "../../assets/illustrations/forbidden.png";
import maintenance from "../../assets/illustrations/maintenance.png";
import notFound from "../../assets/illustrations/not-found.png";
import serverError from "../../assets/illustrations/server-error.png";
import { SHORT_FOOTER } from "../../samples/site";
import type { Screens } from "../names";
import { ServerError } from "../server-error";
import { Maintenance, NoAccess, NotFound, StatusPage } from "../status-page";
import { SiteSearchScreen } from "./content";
import { wait } from "./use-go";

/** 没有正常内容时的几页 */
export const STATUS = {
  异常_空状态: () => (
    <StatusPage
      footer={SHORT_FOOTER}
      illustration={<img src={empty} alt="" />}
      title="还没有收藏的文章"
      message="点文章标题旁的收藏，就会出现在这里。"
      actions={<Button href="/blog">去看文章</Button>}
    />
  ),
  异常_没有搜索结果: () => <SiteSearchScreen example="智能排版" />,
  异常_页面不存在: () => (
    <NotFound
      footer={SHORT_FOOTER}
      illustration={<img src={notFound} alt="" />}
      homeHref="/"
      contactHref="/contact"
    />
  ),
  异常_服务出错: () => (
    <ServerError
      footer={SHORT_FOOTER}
      illustration={<img src={serverError} alt="" />}
      code="500"
      // 示例里一直没修好，看重试没成的样子
      onRetry={async () => {
        await wait();
        throw new Error("500");
      }}
      homeHref="/"
    />
  ),
  异常_维护中: () => (
    <Maintenance
      illustration={<img src={maintenance} alt="" />}
      until="1:00"
      progressHref="/status"
    />
  ),
  异常_没有权限: () => (
    <NoAccess
      footer={SHORT_FOOTER}
      illustration={<img src={forbidden} alt="" />}
      signInHref="/login"
      homeHref="/"
    />
  ),
} satisfies Screens;
