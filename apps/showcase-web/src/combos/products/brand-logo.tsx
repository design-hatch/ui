import { BrandLogo } from "../../components/brand-logo";
import { BRAND } from "../../samples/site";

export function BrandLogoDemo() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <BrandLogo name={BRAND} />
      <BrandLogo name={BRAND} markOnly />
      <div className="ground-ui-media rounded-ui-2xl bg-ui-bg-media p-6">
        <BrandLogo name={BRAND} />
      </div>
    </div>
  );
}
