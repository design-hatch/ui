import { Divider } from "@/components/ui/divider";
import { Row } from "../../row";

export function DividerDemo() {
  return (
    <>
      <Row label="横向">
        <Divider className="mt-4 w-80" />
      </Row>
      <Row label="带文字">
        <Divider className="mt-2 w-80">或</Divider>
      </Row>
      <Row label="纵向">
        <span className="text-ui-md text-ui-text-primary">左边</span>
        <Divider orientation="vertical" />
        <span className="text-ui-md text-ui-text-primary">右边</span>
      </Row>
    </>
  );
}
