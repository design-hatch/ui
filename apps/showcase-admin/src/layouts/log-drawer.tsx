import { Banner } from "@ui/admin/banner";
import { Copyable, DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { Drawer } from "@ui/admin/drawer";
import { StatusDot } from "@ui/admin/status-dot";
import { Table, type TableColumn } from "@ui/admin/table";
import { Tag, type TagProps } from "@ui/admin/tag";
import { SiblingButtons } from "../components/sibling-buttons";
import { type LogAction, type LogChange, type LogEntry, sourceOf } from "./logs.ts";

export const LOG_TONES = {
  新建: "success",
  修改: "brand",
  删除: "error",
  停用: "warning",
  导出: "neutral",
  登录: "neutral",
} as const satisfies Record<LogAction, TagProps["tone"]>;

export const LogResult = ({ entry }: { entry: LogEntry }) => (
  <StatusDot tone={entry.failure ? "error" : "success"}>
    {entry.failure ? "失败" : "成功"}
  </StatusDot>
);

const text = (value: string | undefined) =>
  value === undefined ? null : <span className="py-2 break-words whitespace-normal">{value}</span>;

const FIELD: TableColumn<LogChange> = {
  key: "field",
  title: "字段",
  width: 128,
  rowHeader: true,
  render: ({ field }) => text(field),
};
const FROM: TableColumn<LogChange> = {
  key: "from",
  title: "改前",
  minWidth: 120,
  render: ({ from }) => text(from),
};
const TO: TableColumn<LogChange> = {
  key: "to",
  title: "改后",
  minWidth: 120,
  render: ({ to }) => text(to),
};

/** 不是改动的只有一栏，标题换成说得通的 */
const SECTIONS: Record<LogAction, { title: string; columns: readonly TableColumn<LogChange>[] }> = {
  修改: { title: "改前和改后", columns: [FIELD, FROM, TO] },
  停用: { title: "改前和改后", columns: [FIELD, FROM, TO] },
  新建: { title: "新建时填的", columns: [FIELD, { ...TO, title: "内容" }] },
  删除: { title: "删除前的内容", columns: [FIELD, { ...FROM, title: "内容" }] },
  导出: { title: "导出了什么", columns: [FIELD, { ...TO, title: "内容" }] },
  登录: { title: "详情", columns: [FIELD, { ...TO, title: "内容" }] },
};

/** 一条操作日志：谁、什么时候、从哪里来，改前和改后分两栏对着看。能翻到上一条、下一条 */
export function LogDrawer({
  open,
  entry,
  position,
  onClose,
  onPrevious,
  onNext,
  focusAfterClose,
}: {
  open: boolean;
  /** 关上的过程中还写着原来那一条 */
  entry: LogEntry | undefined;
  /** 第几条、一共几条，写在标题后面 */
  position: string;
  onClose: () => void;
  /** 到头了的不传 */
  onPrevious?: () => void;
  onNext?: () => void;
  focusAfterClose: () => HTMLElement | null | undefined;
}) {
  const section = entry && SECTIONS[entry.action];
  return (
    <Drawer
      open={open}
      onOpenChange={onClose}
      title="操作详情"
      badge={<span className="shrink-0 text-ui-sm text-ui-text-secondary">{position}</span>}
      trailing={<SiblingButtons onPrevious={onPrevious} onNext={onNext} />}
      focusAfterClose={focusAfterClose}
    >
      {entry && (
        <>
          {entry.failure && <Banner tone="error" title="没有成功" message={entry.failure} />}
          <DescriptionList columns={1}>
            <DescriptionItem label="时间">
              <span className="font-ui-number">{entry.time}</span>
            </DescriptionItem>
            <DescriptionItem label="操作人">{entry.by}</DescriptionItem>
            <DescriptionItem label="动作">
              <Tag size="sm" tone={LOG_TONES[entry.action]}>
                {entry.action}
              </Tag>
            </DescriptionItem>
            <DescriptionItem label="对象">{entry.target}</DescriptionItem>
            <DescriptionItem label="来源">{sourceOf(entry)}</DescriptionItem>
            <DescriptionItem label="结果">
              <LogResult entry={entry} />
            </DescriptionItem>
            <DescriptionItem label="编号">
              <Copyable label="编号" text={entry.id}>
                {entry.id}
              </Copyable>
            </DescriptionItem>
          </DescriptionList>
          {section && entry.changes && (
            <section className="flex flex-col gap-3">
              <h3 className="text-ui-md font-ui-medium text-ui-text-primary">{section.title}</h3>
              <Table
                variant="outline"
                label={section.title}
                columns={section.columns}
                rows={entry.changes}
                rowKey={({ field }) => field}
                density="sm"
              />
            </section>
          )}
        </>
      )}
    </Drawer>
  );
}
