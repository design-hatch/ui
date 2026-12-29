import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "@/components/ui/mobile-menu";
import { BRAND, ENTRIES, LOGIN, START } from "../../samples/site";

/** 窗口窄于 1200 时才用得上：手机宽度铺满整屏，平板宽度从右边滑出 */
export function MobileMenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex">
      <Button variant="elevated" onClick={() => setOpen(true)}>
        打开菜单
      </Button>
      <MobileMenu
        open={open}
        onOpenChange={setOpen}
        brand={BRAND}
        homeHref="/"
        entries={ENTRIES}
        primary={START}
        secondary={LOGIN}
        defaultExpanded="产品"
      />
    </div>
  );
}
