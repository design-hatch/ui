import type { ReactElement } from "react";
import { Button } from "@ui/admin/button";
import { PageState } from "@ui/admin/page-state";
import { PageBody } from "./page-body";

export type PageNotFoundProps = {
  /** 占 144×144 的插画 */
  illustration: ReactElement;
  onHome: () => void;
  onBack: () => void;
};

/** 地址不对，或者内容已经删了。菜单还在，另外给两条出去的路 */
export const PageNotFound = ({ illustration, onHome, onBack }: PageNotFoundProps) => (
  <PageBody>
    <div className="flex min-h-full flex-col items-center justify-center">
      <PageState
        size="lg"
        icon={illustration}
        title="找不到这个页面"
        description="链接可能写错了，或者内容已经被删除。"
        actions={
          <>
            <Button onClick={onHome}>返回首页</Button>
            <Button variant="outline" onClick={onBack}>
              返回上一页
            </Button>
          </>
        }
      />
    </div>
  </PageBody>
);
