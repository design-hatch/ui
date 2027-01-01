import { StepItems } from "../../layouts/blocks/steps";
import { White } from "../../row";
import { STEPS } from "../../samples/home";

export function StepCardsDemo() {
  return (
    <White>
      <StepItems steps={STEPS} />
    </White>
  );
}
