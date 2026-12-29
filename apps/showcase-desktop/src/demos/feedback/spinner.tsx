import { Spinner, type SpinnerProps } from "@/components/ui/spinner";
import { Row } from "../../row";

const SPINNER_SIZES = [16, 20, 24, 40] as const;
const SPINNER_TONES: [SpinnerProps["tone"], string, string][] = [
  ["brand", "品牌", "bg-ui-bg-surface"],
  ["neutral", "中性", "bg-ui-bg-surface"],
  ["inverse", "反色", "bg-ui-brand-solid"],
  ["error", "危险按钮上", "bg-ui-error-muted"],
];

export function SpinnerDemo() {
  return (
    <>
      {SPINNER_TONES.map(([tone, label, box]) => (
        <Row key={tone} label={label}>
          <div className={`flex items-center gap-6 rounded-ui-lg p-4 ${box}`}>
            {SPINNER_SIZES.map((size) => (
              <Spinner key={size} tone={tone} size={size} />
            ))}
          </div>
        </Row>
      ))}
    </>
  );
}
