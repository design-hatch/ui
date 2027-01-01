import { Button } from "@ui/web/button";
import { HeaderNav, HeaderNavItem, SiteHeader } from "@ui/web/site-header";
import meetingTable from "../../assets/photos/meeting-table.jpg";
import { SiteBar } from "../../layouts/site-bar";
import { Framed } from "../../row";
import { BRAND, ENTRIES, entriesAt, LOGIN, START } from "../../samples/site";

const shared = {
  brand: BRAND,
  primary: START,
  secondary: LOGIN,
  searchHref: "/search",
  entries: ENTRIES,
};

/** 前三个是官网用的那一份，见 layouts/site-bar.tsx。最后一个只放几样东西，标志是自己写的 */
export function SiteHeaderDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Framed>
        <SiteBar {...shared} />
        <div className="h-20" />
      </Framed>
      <Framed>
        <SiteBar {...shared} tone="solid" entries={entriesAt("价格")} />
        <div className="h-20" />
      </Framed>
      <Framed>
        <SiteBar {...shared} tone="media" />
        <div className="relative h-60 bg-ui-bg-media">
          <img src={meetingTable} alt="" className="size-full object-cover opacity-40" />
        </div>
      </Framed>
      <Framed>
        <SiteHeader
          tone="solid"
          leading={<span className="text-ui-xl font-ui-bold">自己的标志</span>}
          trailing={
            <Button size="md" variant="secondary" href="#site-header">
              联系我们
            </Button>
          }
        >
          <HeaderNav>
            <HeaderNavItem label="作品" href="#site-header" current />
            <HeaderNavItem label="关于" href="#site-header" />
          </HeaderNav>
        </SiteHeader>
        <div className="h-20" />
      </Framed>
    </div>
  );
}
