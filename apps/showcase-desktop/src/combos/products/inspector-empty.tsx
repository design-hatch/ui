import { Inspector } from "@ui/desktop/inspector";
import { InspectorEmpty } from "../../components/inspector-empty";
import { Row } from "../../row";

export function InspectorEmptyDemo() {
  return (
    <>
      <Row label="默认">
        <Inspector>
          <InspectorEmpty />
        </Inspector>
      </Row>
      <Row label="换一句">
        <Inspector>
          <InspectorEmpty>选中文件后在这里看它的信息</InspectorEmpty>
        </Inspector>
      </Row>
    </>
  );
}
