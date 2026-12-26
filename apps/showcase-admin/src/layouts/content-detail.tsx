import { AttachmentsCard, BasicCard, ExpensesCard } from "./detail-cards";
import { DetailPage } from "./detail-page";
import { type ContentDetail as Detail, useContentDetail } from "./use-content-detail";

export type ContentDetailProps = {
  detail: Detail;
  now: string;
  /** 登录的人，改动和评论记在谁名下 */
  me: string;
  /** 改了名称。面包屑这些写着名称的地方跟着换 */
  onRename?: (name: string) => void;
  onBack: () => void;
};

/** 详情：一页看完，从上到下是基本信息、费用明细、附件 */
export function ContentDetail({ detail: initial, onBack, ...options }: ContentDetailProps) {
  const detail = useContentDetail(initial, options);
  return (
    <DetailPage detail={detail} onBack={onBack}>
      <BasicCard detail={detail} />
      <ExpensesCard detail={detail} />
      <AttachmentsCard detail={detail} />
    </DetailPage>
  );
}
