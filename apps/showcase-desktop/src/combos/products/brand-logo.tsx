import { BrandLogo } from "../../components/brand-logo";
import { Row } from "../../row";

export function BrandLogoDemo() {
  return (
    <>
      <Row label="标志">
        <BrandLogo size={16} />
        <BrandLogo />
        <BrandLogo size={48} />
        <BrandLogo size={72} />
      </Row>
      <Row label="图形">
        <BrandLogo type="glyph" />
        <span className="flex rounded-ui-md bg-ui-bg-inverse p-2 text-ui-text-inverse">
          <BrandLogo type="glyph" inherit />
        </span>
        <span className="text-ui-sm text-ui-text-secondary">菜单栏上跟着旁边的颜色</span>
      </Row>
    </>
  );
}
