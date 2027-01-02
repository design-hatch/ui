import { Card } from "@ui/admin/card";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { toast } from "@ui/admin/toast";
import { UploadFileList } from "../components/file-upload";
import { formatAmount } from "./content";
import { ExpenseTable, ExpenseTotal } from "./expense-table";
import type { ContentDetailModel } from "./use-content-detail";

type DetailProps = { detail: ContentDetailModel };

export const BasicCard = ({
  detail: { content, source, visibility },
  titled = true,
  brief = false,
}: DetailProps & {
  /** 上面的标签页已经写着“基本信息”时传 false */
  titled?: boolean;
  /** 只写最要紧的六项，不写来源和起止日期 */
  brief?: boolean;
}) => (
  <Card title={titled ? "基本信息" : undefined}>
    <DescriptionList>
      <DescriptionItem label="负责人">{content.owner}</DescriptionItem>
      <DescriptionItem label="部门">{content.department}</DescriptionItem>
      <DescriptionItem label="金额">{`${formatAmount(content.amount)} 元`}</DescriptionItem>
      <DescriptionItem label="更新时间">{content.updated}</DescriptionItem>
      {!brief && <DescriptionItem label="来源">{source}</DescriptionItem>}
      <DescriptionItem label="可见范围">{visibility}</DescriptionItem>
      {!brief && (
        <>
          <DescriptionItem label="开始日期">{content.start}</DescriptionItem>
          <DescriptionItem label="截止日期">{content.end}</DescriptionItem>
        </>
      )}
      <DescriptionItem label="备注">{content.remark}</DescriptionItem>
    </DescriptionList>
  </Card>
);

/** 手机上每笔的金额挨着排，总数在“金额”那一项里，不再写一遍 */
export const ExpensesCard = ({ detail: { expenses } }: DetailProps) => (
  <Card title="费用明细">
    <ExpenseTable expenses={expenses} />
    <ExpenseTotal expenses={expenses} />
  </Card>
);

export const AttachmentsCard = ({
  detail: { attachments },
}: {
  detail: Pick<ContentDetailModel, "attachments">;
}) =>
  attachments.length > 0 && (
    <Card title="附件">
      <UploadFileList
        label="附件"
        columns={2}
        value={attachments}
        onDownload={(key) =>
          toast.success(`已开始下载“${attachments.find((file) => file.key === key)?.name}”`)
        }
      />
    </Card>
  );
