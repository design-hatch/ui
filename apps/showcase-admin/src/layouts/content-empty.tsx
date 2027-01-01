import { Upload } from "lucide-react";
import type { ReactElement } from "react";
import { Button } from "@ui/admin/button";
import { PageHeader } from "@ui/admin/page-header";
import { PageState } from "@ui/admin/page-state";

export type ContentEmptyProps = {
  /** 占 104×104 的插画 */
  illustration: ReactElement;
  onCreate: () => void;
  onImport: () => void;
};

/** 一条内容都没有时的列表：没有东西可搜，所以搜索、筛选和页头的按钮都收起来，只留新建和导入 */
export function ContentEmpty({ illustration, onCreate, onImport }: ContentEmptyProps) {
  return (
    <>
      <PageHeader variant="bar" title="全部内容" />
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center">
          <PageState
            icon={illustration}
            title="还没有内容"
            description="新建第一条，或者从表格导入已有的数据。"
            actions={
              <div className="flex flex-col items-center gap-2">
                <Button onClick={onCreate}>新建内容</Button>
                <Button variant="ghost" icon={Upload} onClick={onImport}>
                  从表格导入
                </Button>
              </div>
            }
          />
        </div>
      </div>
    </>
  );
}
