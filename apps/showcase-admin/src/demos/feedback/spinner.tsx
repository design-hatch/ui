import { Spinner } from "@ui/admin/spinner";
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
      <Row label="跟着旁边的字">
        <span className="flex items-center gap-3 rounded-ui-md bg-ui-brand-solid p-3 text-ui-brand-on-solid">
          {SIZES.map((size) => (
            <Spinner key={size} size={size} tone="current" />
          ))}
        </span>
      </Row>
    </>
  );
}
