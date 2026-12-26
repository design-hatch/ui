import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { PageStatus } from "@/components/ui/page-status";
import { PageBody } from "./page-body";

export type PageNotFoundProps = {
  /** 占 144×144 的插画 */
  illustration: ReactNode;
  onHome: () => void;
  onBack: () => void;
};

/** 地址不对，或者内容已经删了。菜单还在，另外给两条出去的路 */
export const PageNotFound = ({ illustration, onHome, onBack }: PageNotFoundProps) => (
  <PageBody>
    <div className="flex min-h-full flex-col items-center justify-center">
      <PageStatus
        type="notfound"
        illustration={illustration}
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
