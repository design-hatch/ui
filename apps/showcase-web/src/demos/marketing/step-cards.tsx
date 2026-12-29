import { StepCards } from "@/components/ui/step-cards";
import { White } from "../../row";
import { STEPS } from "../../samples/home";

export function StepCardsDemo() {
  return (
    <White>
      <StepCards steps={STEPS} />
    </White>
  );
}
