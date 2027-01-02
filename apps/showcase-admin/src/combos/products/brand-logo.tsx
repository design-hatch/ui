import { BrandLogo, TopBrand } from "../../components/brand-logo";
import { Row } from "../../row";

export function BrandLogoDemo() {
  return (
    <>
      <Row label="32 和 40">
        <BrandLogo />
        <BrandLogo size={40} />
      </Row>
      <Row label="顶部导航最左边">
        <TopBrand name="组织名称" />
      </Row>
    </>
  );
}
