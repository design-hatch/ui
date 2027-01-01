import { Stat, StatGroup } from "@ui/web/stat";
import { STATS } from "../../samples/home";

export function StatDemo() {
  return (
    <div className="flex flex-col gap-6">
      {[STATS, STATS.slice(0, 2)].map((items) => (
        <StatGroup key={items.length}>
          {items.map((item) => (
            <Stat key={item.label} {...item} />
          ))}
        </StatGroup>
      ))}
    </div>
  );
}
