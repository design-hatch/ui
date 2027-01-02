import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { Copyable, DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { Divider } from "@ui/admin/divider";
import { Drawer } from "@ui/admin/drawer";
import { Tag } from "@ui/admin/tag";
import { SiblingButtons } from "../components/sibling-buttons";
import { type Content, formatAmount, STATUS_TONES } from "./content";
import { type ContentRecord, ContentRecords } from "./content-records";
import { EditContentDrawer } from "./edit-content-drawer";

export type ContentDetailLink = {
  /** 这一条的详情页在哪里 */
  hrefOf: (item: Content) => string;
};

/** 不离开列表看一条内容。上一条、下一条跟着列表现在的筛选和排序，编辑叠在它上面 */
export function ContentDrawer({
  content,
  onClose,
  onSave,
  previous,
  next,
  onMove,
  records,
  now,
  detail,
  focusAfterClose,
}: {
  /** 正在看哪一条，没有时抽屉是关着的 */
  content: Content | undefined;
  onClose: () => void;
  onSave: (content: Content) => void;
  /** 到头了的那一边是空的 */
  previous: Content | undefined;
  next: Content | undefined;
  onMove: (content: Content) => void;
  records: (content: Content) => readonly ContentRecord[];
  /** 现在的时间，今天的记录只写几点几分 */
  now: string;
  detail: ContentDetailLink;
  /** 关掉以后焦点去哪里：看着看着可能已经翻到别的页，打开它的那个名称不在了 */
  focusAfterClose: (content: Content) => HTMLElement | null | undefined;
}) {
  // 离开的动画播完之前，里面还留着刚才那一条
  const [shown, setShown] = useState(content);
  if (content && content !== shown) setShown(content);
  const [editing, setEditing] = useState(false);

  const top = useRef<HTMLDivElement>(null);
  const id = shown?.id;
  useLayoutEffect(() => {
    // 换了一条，从头看起
    top.current?.parentElement?.scrollTo(0, 0);
  }, [id]);
  if (!shown) return null;
  return (
    <Drawer
      open={content !== undefined}
      onOpenChange={onClose}
      title={shown.name}
      badge={
        <Tag size="sm" tone={STATUS_TONES[shown.status]}>
          {shown.status}
        </Tag>
      }
      trailing={
        <SiblingButtons
          onPrevious={previous && (() => onMove(previous))}
          onNext={next && (() => onMove(next))}
        />
      }
      actions={
        <>
          <Button href={detail.hrefOf(shown)} variant="outline">
            查看详情页
          </Button>
          <Button onClick={() => setEditing(true)}>编辑</Button>
        </>
      }
      focusAfterClose={() => focusAfterClose(shown)}
    >
      <div ref={top}>
        <DescriptionList columns={1}>
          <DescriptionItem label="编号">
            <Copyable label="编号" text={shown.id}>
              {shown.id}
            </Copyable>
          </DescriptionItem>
          <DescriptionItem label="负责人">{shown.owner}</DescriptionItem>
          <DescriptionItem label="部门">{shown.department}</DescriptionItem>
          <DescriptionItem label="金额">{`${formatAmount(shown.amount)} 元`}</DescriptionItem>
          <DescriptionItem label="创建时间">{shown.created}</DescriptionItem>
          <DescriptionItem label="更新时间">{shown.updated}</DescriptionItem>
          <DescriptionItem label="备注">{shown.remark}</DescriptionItem>
        </DescriptionList>
      </div>
      <Divider />
      <h3 className="text-ui-md font-ui-semibold text-ui-text-primary">操作记录</h3>
      <ContentRecords records={records(shown)} now={now} />
      {/* 写在抽屉里面，才会叠在它上面，按 Esc 也只关上面这一层 */}
      <EditContentDrawer
        content={editing ? shown : undefined}
        onClose={() => setEditing(false)}
        onSave={onSave}
      />
    </Drawer>
  );
}
