import { StatHighlights } from "@/components/ui/stat-highlights";
import { STATS } from "../../samples/home";

export function StatHighlightsDemo() {
  return (
    <div className="flex flex-col gap-6">
      <StatHighlights items={STATS} />
      <StatHighlights items={STATS.slice(0, 2)} />
    </div>
  );
}
