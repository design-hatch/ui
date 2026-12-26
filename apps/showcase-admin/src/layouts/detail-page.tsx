import { Ellipsis } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Copyable } from "@/components/ui/description-list";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { wait } from "./attempt";
import { STATUS_TONES } from "./content";
import { DetailFrame } from "./detail-frame";
import { EditContentDrawer } from "./edit-content-drawer";
import type { ContentDetailModel } from "./use-content-detail";
import { useControlSize, useScreen } from "./use-screen";

const notYet = () => toast.text("这里还没做");

/** 一条内容的详情页，下面放什么由各页决定 */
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
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const phone = useScreen() === "phone";
  const size = useControlSize();

  return (
    <>
      <DetailFrame
        title={content.name}
        status={
          <Tag size="sm" tone={STATUS_TONES[content.status]}>
            {content.status}
          </Tag>
        }
        meta={
          <>
            {phone ? (
              <span>编号 {content.id}</span>
            ) : (
              <Copyable label="编号" text={content.id}>
                编号 {content.id}
              </Copyable>
            )}
            <span>
              {content.owner} 创建于 {content.created.slice(0, 10)}
            </span>
          </>
        }
        more={
          <DropdownMenu
            align="end"
            trigger={
              <IconButton icon={Ellipsis} variant={phone ? "ghost" : "outline"} label="更多操作" />
            }
          >
            <MenuItem onSelect={notYet}>复制</MenuItem>
            <MenuItem onSelect={notYet}>移动到</MenuItem>
            <MenuItem onSelect={notYet}>导出</MenuItem>
            <MenuDivider />
            <MenuItem danger onSelect={() => setDeleting(true)}>
              删除
            </MenuItem>
          </DropdownMenu>
        }
        actions={
          <>
            <Button
              variant="outline"
              size={size}
              onClick={() => toast.success(`已${detail.toggle()}“${content.name}”`)}
            >
              {content.status === "停用" ? "启用" : "停用"}
            </Button>
            <Button size={size} onClick={() => setEditing(true)}>
              编辑
            </Button>
          </>
        }
        onBack={onBack}
      >
        {children}
      </DetailFrame>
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
    </>
  );
}
