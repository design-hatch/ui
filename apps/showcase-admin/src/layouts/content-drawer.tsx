import { useLayoutEffect, useRef, useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { DescriptionList } from "@/components/ui/description-list";
import { Divider } from "@/components/ui/divider";
import { Drawer } from "@/components/ui/drawer";
import { NavLink, type RenderLink } from "@/components/ui/nav-link";
import { Tag } from "@/components/ui/tag";
import { type Content, formatAmount, STATUS_TONES } from "./content";
import { type ContentRecord, ContentRecords } from "./content-records";
import { EditContentDrawer } from "./edit-content-drawer";

export type ContentDetailLink = {
  /** 这一条的详情页在哪里 */
  hrefOf: (item: Content) => string;
  renderLink: RenderLink;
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
      status={
        <Tag size="sm" tone={STATUS_TONES[shown.status]}>
          {shown.status}
        </Tag>
      }
      siblings={{
        onPrevious: previous && (() => onMove(previous)),
        onNext: next && (() => onMove(next)),
      }}
      footer={
        <>
          <NavLink
            href={detail.hrefOf(shown)}
            renderLink={detail.renderLink}
            className={buttonClass({ variant: "outline" })}
          >
            查看详情页
          </NavLink>
          <Button onClick={() => setEditing(true)}>编辑</Button>
        </>
      }
      focusAfterClose={() => focusAfterClose(shown)}
    >
      <div ref={top}>
        <DescriptionList
          columns={1}
          items={[
            { label: "编号", value: shown.id, copy: shown.id },
            { label: "负责人", value: shown.owner },
            { label: "部门", value: shown.department },
            { label: "金额", value: `${formatAmount(shown.amount)} 元` },
            { label: "创建时间", value: shown.created },
            { label: "更新时间", value: shown.updated },
            { label: "备注", value: shown.remark },
          ]}
        />
      </div>
      <Divider />
      <h3 className="text-ui-md font-semibold text-ui-text-primary">操作记录</h3>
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
