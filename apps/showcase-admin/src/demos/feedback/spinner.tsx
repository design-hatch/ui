import { Spinner } from "@/components/ui/spinner";
import { Row } from "../../row";

const SIZES = [16, 20, 24, 40] as const;

export function SpinnerDemo() {
  return (
    <>
      <Row label="品牌">
        {SIZES.map((size) => (
          <Spinner key={size} size={size} />
        ))}
      </Row>
      <Row label="中性">
        {SIZES.map((size) => (
          <Spinner key={size} size={size} tone="neutral" />
        ))}
      </Row>
      <Row label="反色">
        <span className="flex items-center gap-3 rounded-ui-md bg-ui-brand-solid p-3">
          {SIZES.map((size) => (
            <Spinner key={size} size={size} tone="inverse" />
          ))}
        </span>
      </Row>
    </>
  );
}
