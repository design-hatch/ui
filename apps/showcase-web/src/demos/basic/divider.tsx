import { Divider } from "@/components/ui/divider";
import { White } from "../../row";

export function DividerDemo() {
  return (
    <White>
      <div className="flex max-w-100 flex-col gap-6">
        <Divider />
        <Divider inset />
        <Divider>或</Divider>
      </div>
    </White>
  );
}
