import { SiteHeader } from "@/components/ui/site-header";
import meetingTable from "../../assets/photos/meeting-table.jpg";
import { Framed } from "../../row";
import { BRAND, ENTRIES, entriesAt, LOGIN, START } from "../../samples/site";

const shared = {
  brand: BRAND,
  primary: START,
  secondary: LOGIN,
  searchHref: "/search",
  entries: ENTRIES,
};

export function SiteHeaderDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Framed>
        <SiteHeader {...shared} />
        <div className="h-20" />
      </Framed>
      <Framed>
        <SiteHeader {...shared} tone="solid" entries={entriesAt("价格")} />
        <div className="h-20" />
      </Framed>
      <Framed>
        <SiteHeader {...shared} tone="media" />
        <div className="relative h-60 bg-ui-bg-media">
          <img src={meetingTable} alt="" className="size-full object-cover opacity-40" />
        </div>
      </Framed>
    </div>
  );
}
