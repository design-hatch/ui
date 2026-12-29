import { Kbd } from "@/components/ui/kbd";
import { Row } from "../../row";

export function KbdDemo() {
  return (
    <>
      <Row label="单个">
        <Kbd keys="e" />
        <Kbd keys="enter" />
      </Row>
      <Row label="组合">
        <Kbd keys="mod+k" />
        <Kbd keys="mod+shift+p" />
      </Row>
    </>
  );
}
