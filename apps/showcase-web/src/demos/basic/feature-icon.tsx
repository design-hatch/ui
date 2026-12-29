import { Zap } from "lucide-react";
import { FeatureIcon } from "@/components/ui/feature-icon";
import { Row, White } from "../../row";

export function FeatureIconDemo() {
  return (
    <White>
      <div className="flex flex-col gap-4">
        <Row label="颜色">
          <FeatureIcon icon={<Zap />} />
          <FeatureIcon icon={<Zap />} tone="neutral" />
          <FeatureIcon icon={<Zap />} tone="success" />
          <FeatureIcon icon={<Zap />} tone="warning" />
          <FeatureIcon icon={<Zap />} tone="info" />
        </Row>
        <Row label="大小">
          <FeatureIcon icon={<Zap />} size="sm" />
          <FeatureIcon icon={<Zap />} />
          <FeatureIcon icon={<Zap />} size="lg" />
        </Row>
      </div>
    </White>
  );
}
