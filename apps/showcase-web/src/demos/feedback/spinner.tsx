import { Spinner } from "@/components/ui/spinner";
import { Row } from "../../row";

export function SpinnerDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="大小">
        <Spinner size={16} />
        <Spinner />
        <Spinner size={24} />
        <Spinner size={40} />
      </Row>
      <Row label="颜色">
        <Spinner tone="neutral" size={24} />
        <span className="rounded-ui-xl bg-ui-brand-solid p-3">
          <Spinner tone="inverse" size={24} />
        </span>
      </Row>
    </div>
  );
}
