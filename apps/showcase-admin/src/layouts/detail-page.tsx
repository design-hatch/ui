import { Ellipsis } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Copyable } from "@/components/ui/description-list";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { PageHeader } from "@/components/ui/page-header";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { wait } from "./attempt";
import { STATUS_TONES } from "./content";
import { EditContentDrawer } from "./edit-content-drawer";
import type { ContentDetailModel } from "./use-content-detail";

const notYet = () => toast.text("这里还没做");

/**
 * 一条内容的详情页，下面放什么由各页决定。
 * 滚动后页头停在顶部，收成 48 高，只留名称和操作
 */
export function DetailPage({
  detail,
  onBack,
  children,
}: {
  detail: ContentDetailModel;
  /** 返回列表。删掉以后也回去 */
  onBack: () => void;
  children: ReactNode;
}) {
  const { content } = detail;
  const [scrolled, setScrolled] = useState(false);
  /** 焦点在名称下面那一行里，这时不收，不然看不见停在哪里 */
  const [inMeta, setInMeta] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const small = scrolled && !inMeta;

  return (
    // 量得到这一块有多高，里面固定在一侧的栏用 cqh 占满
    <div className="flex min-h-0 flex-1 flex-col [container-type:size]">
      <div
        onScroll={({ currentTarget }) => setScrolled(currentTarget.scrollTop > 24)}
        className="relative min-h-0 flex-1 scroll-pt-16 overflow-y-auto px-6 pb-6"
      >
        {/* 占的高度一直是 56，收起时只是把里面裁短，下面的内容不会跳 */}
        <div className="pointer-events-none sticky top-2 z-20 -mx-6 mt-5 h-14">
          <div
            className={cx(
              "pointer-events-auto absolute inset-x-0 -top-2 overflow-clip bg-ui-bg-surface px-6 pt-2",
              small ? "h-12 border-b border-ui-border-default" : "h-16",
            )}
          >
            <PageHeader
              type="detail"
              onBack={onBack}
              title={content.name}
              status={
                <Tag size="sm" tone={STATUS_TONES[content.status]}>
                  {content.status}
                </Tag>
              }
              meta={
                <>
                  <span
                    onFocus={() => setInMeta(true)}
                    onBlur={() => setInMeta(false)}
                    className="flex"
                  >
                    <Copyable label="编号" text={content.id}>
                      编号 {content.id}
                    </Copyable>
                  </span>
                  <span>
                    {content.owner} 创建于 {content.created.slice(0, 10)}
                  </span>
                </>
              }
              actions={
                <>
                  <DropdownMenu
                    align="end"
                    trigger={<IconButton icon={Ellipsis} variant="outline" label="更多操作" />}
                  >
                    <MenuItem onSelect={notYet}>复制</MenuItem>
                    <MenuItem onSelect={notYet}>移动到</MenuItem>
                    <MenuItem onSelect={notYet}>导出</MenuItem>
                    <MenuDivider />
                    <MenuItem danger onSelect={() => setDeleting(true)}>
                      删除
                    </MenuItem>
                  </DropdownMenu>
                  <Button
                    variant="outline"
                    onClick={() => toast.success(`已${detail.toggle()}“${content.name}”`)}
                  >
                    {content.status === "停用" ? "启用" : "停用"}
                  </Button>
                  <Button onClick={() => setEditing(true)}>编辑</Button>
                </>
              }
            />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-4">{children}</div>
      </div>
      <EditContentDrawer
        content={editing ? content : undefined}
        onClose={() => setEditing(false)}
        onSave={detail.save}
      />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        type="danger"
        title={`删除“${content.name}”？`}
        description="删除后不能恢复，引用它的报表也会失效。"
        confirmLabel="删除"
        onConfirm={async () => {
          await wait(800);
          toast.success(`已删除“${content.name}”`);
          onBack();
        }}
      />
    </div>
  );
}
