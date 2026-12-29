import { SiteHeader } from "@/components/ui/site-header";
import { Framed } from "../../row";
import { BRAND, entriesAt } from "../../samples/site";

/** 停留或点按“产品”“解决方案”打开。窗口窄于 1200 时没有，换成移动端菜单 */
export function MegaMenuDemo() {
  return (
    <>
      <p className="text-ui-md text-ui-text-secondary">
        “产品”是分栏的，“解决方案”只有一组，是单列的。当前页用浅品牌色底标出来。
      </p>
      <Framed>
        <SiteHeader brand={BRAND} tone="solid" entries={entriesAt("项目进度")} />
        <div className="h-20" />
      </Framed>
    </>
  );
}
