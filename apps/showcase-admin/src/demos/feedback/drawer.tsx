import { useState } from "react";
import { Bot } from "lucide-react";
import { ActivityItem, ActivityList } from "@ui/admin/activity-item";
import { Button } from "@ui/admin/button";
import { ConfirmDialog } from "@ui/admin/confirm-dialog";
import { DescriptionList } from "@ui/admin/description-list";
import { Divider } from "@ui/admin/divider";
import { DialogClose, DialogSubmit } from "@ui/admin/dialog";
import { Drawer } from "@ui/admin/drawer";
import { FormItem } from "@ui/admin/form-item";
import { SelectField } from "@ui/admin/select-field";
import { Skeleton } from "@ui/admin/skeleton";
import { Tag } from "@ui/admin/tag";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import { toast } from "@ui/admin/toast";
import { SiblingButtons } from "../../components/sibling-buttons";
import { NewCategoryDialog } from "../../layouts/new-category-dialog";
import { Row } from "../../row";

const CONTENTS = [
  { name: "季度经营报表", id: "A-1024", owner: "张三", amount: "12,800.00 元" },
  { name: "新人入职手册", id: "A-1023", owner: "李四", amount: "3,260.00 元" },
  { name: "秋季活动方案", id: "A-1022", owner: "王五", amount: "48,000.00 元" },
];

function ViewDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [index, setIndex] = useState(0);
  const now = CONTENTS[index];
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={now?.name ?? ""}
      badge={
        <Tag tone="success" size="sm">
          启用
        </Tag>
      }
      trailing={
        <SiblingButtons
          onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
          onNext={index < CONTENTS.length - 1 ? () => setIndex(index + 1) : undefined}
        />
      }
      actions={
        <>
          <Button variant="outline">查看详情页</Button>
          <Button>编辑</Button>
        </>
      }
    >
      <DescriptionList
        columns={1}
        items={[
          { label: "编号", value: now?.id, copy: now?.id },
          { label: "负责人", value: now?.owner },
          { label: "部门", value: "产品部" },
          { label: "金额", value: now?.amount },
          { label: "备注" },
        ]}
      />
      <Divider />
      <h3 className="text-ui-md font-semibold text-ui-text-primary">操作记录</h3>
      <ActivityList>
        {Array.from({ length: 12 }, (_, item) => (
          <ActivityItem
            key={item}
            name="张三"
            action="修改了 1 个字段"
            time="14:30"
            changes={[{ field: "状态", from: "停用", to: "启用" }]}
          />
        ))}
        <ActivityItem name="系统" icon={Bot} action="自动创建了这条内容" time="12-01" />
      </ActivityList>
    </Drawer>
  );
}

function EditDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("季度经营报表");
  const [department, setDepartment] = useState("产品部");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [adding, setAdding] = useState(false);
  const dirty = name !== "季度经营报表" || department !== "产品部" || note !== "";
  const reset = () => {
    setName("季度经营报表");
    setDepartment("产品部");
    setNote("");
  };
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      reset();
      onOpenChange(false);
      toast.success("已保存");
    }, 1500);
  };
  const close = () => (dirty ? setLeaving(true) : onOpenChange(false));
  return (
    <Drawer
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      title="编辑内容"
      size="lg"
      busy={saving}
      onSubmit={save}
      actions={
        <>
          <DialogClose>取消</DialogClose>
          <DialogSubmit>保存</DialogSubmit>
        </>
      }
    >
      <FormItem label="名称" required>
        <TextField value={name} onValueChange={setName} />
      </FormItem>
      <FormItem label="部门">
        <SelectField
          value={department}
          onValueChange={(next) => setDepartment(next ?? "")}
          options={["产品部", "市场部", "财务部"].map((value) => ({ value, label: value }))}
        />
      </FormItem>
      <FormItem label="备注">
        <TextArea value={note} onValueChange={setNote} />
      </FormItem>
      <Button variant="outline" className="self-start" onClick={() => setAdding(true)}>
        新建分类
      </Button>
      <NewCategoryDialog open={adding} onOpenChange={setAdding} />
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="不保存就关闭？"
        description="刚才的修改会丢失。"
        confirmLabel="不保存"
        onConfirm={() => {
          reset();
          onOpenChange(false);
        }}
      />
    </Drawer>
  );
}

export function DrawerDemo() {
  const [shown, setShown] = useState<"view" | "edit" | "loading">();
  const props = (own: NonNullable<typeof shown>) => ({
    open: shown === own,
    onOpenChange: (open: boolean) => setShown(open ? own : undefined),
  });
  return (
    <Row label="点开看">
      <Button variant="outline" onClick={() => setShown("view")}>
        查看，宽 480
      </Button>
      <Button variant="outline" onClick={() => setShown("edit")}>
        编辑，宽 720
      </Button>
      <Button variant="outline" onClick={() => setShown("loading")}>
        正在加载
      </Button>
      <ViewDrawer {...props("view")} />
      <EditDrawer {...props("edit")} />
      <Drawer {...props("loading")} title="季度经营报表">
        <Skeleton />
      </Drawer>
    </Row>
  );
}
