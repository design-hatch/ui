import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { RadioGroup, type RadioOption } from "@/components/ui/radio";
import { White } from "../../row";
import { submitted } from "../../surfaces";

type Source = "search" | "friend" | "media";
const SOURCES: RadioOption<Source>[] = [
  { value: "search", label: "搜索引擎" },
  { value: "friend", label: "朋友介绍" },
  { value: "media", label: "媒体报道" },
];

export function RadioDemo() {
  const [source, setSource] = useState<Source | null>(null);
  const [result, setResult] = useState("");
  return (
    <White>
      <div className="grid grid-cols-1 items-start gap-8 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
        <RadioGroup label="从哪里知道我们" options={SOURCES} defaultValue="search" />
        <RadioGroup
          label="从哪里知道我们"
          description="选好以后，错误就换回说明"
          options={SOURCES}
          value={source}
          onValueChange={setSource}
          error={!source && "请选择一项"}
          required
        />
        <RadioGroup
          label="有一项不能选"
          options={[
            { value: "mail", label: "邮件" },
            { value: "sms", label: "短信", disabled: true },
            { value: "phone", label: "电话" },
          ]}
          defaultValue="phone"
        />
        <RadioGroup
          label="整组不能选"
          description="提交以后不能再改"
          options={SOURCES}
          defaultValue="friend"
          disabled
        />
        <RadioGroup
          label="文字很长，里面带链接"
          options={[
            {
              value: "all",
              label: (
                <>
                  接收产品更新和活动通知，每月不超过两封，随时可以退订，内容范围见
                  <Link href="#radio">《通知说明》</Link>
                </>
              ),
            },
            { value: "none", label: "不接收" },
          ]}
        />
        <form
          className="flex flex-col items-start gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setResult(submitted(event.currentTarget));
          }}
          onReset={() => setResult("")}
        >
          <RadioGroup label="放在表单里，必须选" name="source" options={SOURCES} required />
          <div className="flex gap-3">
            <Button type="submit">提交</Button>
            <Button type="reset" variant="secondary">
              重置
            </Button>
          </div>
          <output className="text-ui-sm text-ui-text-secondary">{result}</output>
        </form>
      </div>
    </White>
  );
}
