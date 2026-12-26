import { Card } from "@/components/ui/card";
import { DescriptionList } from "@/components/ui/description-list";
import { UploadFileList } from "@/components/ui/file-upload";
import { toast } from "@/components/ui/toast";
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
    <DescriptionList
      items={[
        { label: "负责人", value: content.owner },
        { label: "部门", value: content.department },
        { label: "金额", value: `${formatAmount(content.amount)} 元` },
        { label: "更新时间", value: content.updated },
        ...(brief ? [] : [{ label: "来源", value: source }]),
        { label: "可见范围", value: visibility },
        ...(brief
          ? []
          : [
              { label: "开始日期", value: content.start },
              { label: "截止日期", value: content.end },
            ]),
        { label: "备注", value: content.remark },
      ]}
    />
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
