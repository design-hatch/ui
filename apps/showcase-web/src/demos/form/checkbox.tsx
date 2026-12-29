import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "@/components/ui/link";
import { White } from "../../row";

export function CheckboxDemo() {
  const [agreed, setAgreed] = useState(false);
  return (
    <White>
      <div className="flex flex-col gap-1">
        <Checkbox checked={agreed} onCheckedChange={setAgreed}>
          我已阅读并同意<Link href="#checkbox">《服务条款》</Link>
        </Checkbox>
        <Checkbox defaultChecked>订阅每月更新</Checkbox>
        <Checkbox indeterminate>全选</Checkbox>
        <Checkbox error>没有勾选时提交</Checkbox>
        <Checkbox disabled>不能选</Checkbox>
        <Checkbox disabled defaultChecked>
          已经选好，不能改
        </Checkbox>
      </div>
    </White>
  );
}
