import { PropertyPanel } from "@ui/desktop/property-panel";
import { PropertyEmpty } from "../../components/property-empty";
import { Row } from "../../row";

export function PropertyEmptyDemo() {
  return (
    <>
      <Row label="默认">
        <PropertyPanel>
          <PropertyEmpty />
        </PropertyPanel>
      </Row>
      <Row label="换一句">
        <PropertyPanel>
          <PropertyEmpty>选中文件后在这里看它的信息</PropertyEmpty>
        </PropertyPanel>
      </Row>
    </>
  );
}
