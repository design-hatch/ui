import { Info, Plus, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { TextField } from "@/components/ui/text-field";

const TEXT_FIELD_SIZES = ["md", "lg"] as const;
const TEXT_FIELD_CARD = "rounded-ui-xl bg-ui-bg-surface p-6 shadow-ui-sm";
const TEXT_FIELD_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] items-start gap-x-6 gap-y-5";

export function TextFieldDemo() {
  const [name, setName] = useState("未命名/文档");
  const [locked, setLocked] = useState(false);
  const [sent, setSent] = useState("");
  return (
    <>
      {TEXT_FIELD_SIZES.map((size) => (
        <div key={size} className={`${TEXT_FIELD_CARD} ${TEXT_FIELD_GRID}`}>
          <TextField
            size={size}
            label={size === "md" ? "名称" : "名称，40 高"}
            placeholder="请输入名称"
            description="会显示在标题栏"
          />
          <TextField
            size={size}
            label="名称"
            defaultValue="未命名文档"
            description="会显示在标题栏"
          />
          <TextField
            size={size}
            label="名称"
            value={name}
            onValueChange={setName}
            description="改对以后，错误就换回说明"
            error={name.includes("/") && "名称不能包含斜杠"}
          />
          <TextField
            size={size}
            label="名称"
            defaultValue="未命名文档"
            description="会显示在标题栏"
            disabled
          />
          <TextField
            size={size}
            label="名称"
            defaultValue="未命名文档"
            description="会显示在标题栏"
            readOnly
          />
          <TextField
            size={size}
            label="负责人"
            labelEnd={<Link href="#text-field">从通讯录选</Link>}
            icon={User}
            trailingIcon={Info}
            placeholder="请输入姓名"
            required
          />
        </div>
      ))}
      <div className="max-w-160">
        <TextField
          on="page"
          size="lg"
          icon={Plus}
          label="添加一件事"
          labelHidden
          placeholder="添加一件事，按回车确认"
        />
      </div>
      <form
        className={`${TEXT_FIELD_CARD} flex max-w-90 flex-col gap-5`}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map((pair) => pair.join("=")).join("，"));
        }}
        onReset={() => setSent("")}
      >
        <fieldset disabled={locked} className="flex flex-col gap-5">
          <TextField label="名称" name="name" defaultValue="未命名文档" required />
          <TextField
            label="很长的标题放不下时写到第二行，下面的输入框往下让，不会被盖住"
            name="note"
            defaultValue="很长的内容在框里放不下时，后面用省略号，点进去可以左右移动光标看完"
            description="很长的说明也会自己换行，写清楚这一项填在哪里、用来做什么，不用担心放不下。"
          />
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button variant="ghost" onClick={() => setLocked(!locked)}>
            {locked ? "解除禁用" : "禁用整张表单"}
          </Button>
        </div>
        <output className="text-ui-xs text-ui-text-secondary">{sent}</output>
      </form>
    </>
  );
}
