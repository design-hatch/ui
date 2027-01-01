import { Divider } from "@ui/web/divider";
import { White } from "../../row";

export function DividerDemo() {
  return (
    <White>
      <div className="flex max-w-100 flex-col gap-6">
        <Divider />
        <Divider className="pl-4" />
        <Divider>或</Divider>
      </div>
    </White>
  );
}
