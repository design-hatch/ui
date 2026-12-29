import { CheckItem } from "@/components/ui/check-item";
import { White } from "../../row";

export function CheckItemDemo() {
  return (
    <White>
      <ul className="flex max-w-80 flex-col gap-3">
        <CheckItem>历史版本随时找回</CheckItem>
        <CheckItem>外部访客只看到分享的部分，改动不会同步到别的文档里</CheckItem>
        <CheckItem excluded>单点登录</CheckItem>
      </ul>
    </White>
  );
}
