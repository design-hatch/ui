import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { ViewBar, type ViewItem } from "@/components/ui/view-bar";
import { Row } from "../../row";

const VIEWS: readonly ViewItem[] = [
  { value: "all", label: "全部", count: 1284, locked: true },
  { value: "mine", label: "我负责的", count: 36 },
  { value: "review", label: "待处理", count: 8 },
];

export function ViewBarDemo() {
  const [views, setViews] = useState(VIEWS);
  const [value, setValue] = useState("mine");
  const [modified, setModified] = useState(true);
  const [saving, setSaving] = useState(false);
  const locked = views.find((view) => view.value === value)?.locked;
  const change = (next: string) => {
    setValue(next);
    setModified(false);
  };
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setModified(false);
      toast.success("已保存到视图");
    }, 1000);
  };
  const create = () => {
    const label = `新视图 ${views.length - VIEWS.length + 1}`;
    setViews([...views, { value: label, label }]);
    change(label);
  };
  return (
    <>
      <ViewBar
        views={views}
        value={value}
        onValueChange={change}
        modified={modified}
        saving={saving}
        onReset={() => setModified(false)}
        onSave={locked ? undefined : save}
        onCreate={create}
      />
      <Row label="改一下条件">
        <Button variant="outline" disabled={modified} onClick={() => setModified(true)}>
          假装改了筛选
        </Button>
      </Row>
      <Row label="放不下">
        <div className="flex w-80">
          <ViewBar views={views} value={value} onValueChange={change} onCreate={create} />
        </div>
      </Row>
    </>
  );
}
