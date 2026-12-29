import { BrandLogo } from "@/components/ui/brand-logo";
import { Row } from "../../row";

export function BrandLogoDemo() {
  return (
    <Row label="32 和 40">
      <BrandLogo />
      <BrandLogo size={40} />
    </Row>
  );
}
