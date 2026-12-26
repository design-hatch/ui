import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { FormItem } from "@/components/ui/form-item";
import { TextField } from "@/components/ui/text-field";
import type { Content } from "../samples/content";

/** 在列表里改一条内容，保存后列表里这一行跟着更新 */
export function EditContentDrawer({
  content,
  onClose,
  onSave,
}: {
  /** 正在改哪一条，没有时抽屉是关着的 */
  content: Content | undefined;
  onClose: () => void;
  onSave: (content: Content) => void;
}) {
  // 离开的动画播完之前，里面还留着刚才那一条
  const [shown, setShown] = useState(content);
  const [name, setName] = useState(content?.name ?? "");
  if (content && content !== shown) {
    setShown(content);
    setName(content.name);
  }
  return (
    <Drawer
      open={content !== undefined}
      onOpenChange={onClose}
      title="编辑内容"
      onSubmit={() => {
        if (shown) onSave({ ...shown, name });
        onClose();
      }}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button type="submit">保存</Button>
        </>
      }
    >
      <FormItem label="名称" required>
        <TextField value={name} onValueChange={setName} />
      </FormItem>
    </Drawer>
  );
}
