import { useState } from "react";
import { BrandLogo } from "../../components/brand-logo";
import { Button } from "@ui/web/button";
import { Drawer, DrawerGroup, DrawerItem, DrawerMenu } from "@ui/web/drawer";
import { BRAND, ENTRIES, LOGIN, START } from "../../samples/site";

/** 手机宽度铺满整屏，平板起从右边滑出 */
export function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex gap-3">
      <Drawer
        trigger={<Button variant="secondary">打开菜单</Button>}
        header={<BrandLogo name={BRAND} />}
        footer={
          <>
            <Button href={START.href}>{START.label}</Button>
            <Button href={LOGIN.href} variant="secondary">
              {LOGIN.label}
            </Button>
          </>
        }
      >
        <DrawerMenu defaultExpanded="产品">
          {ENTRIES.map(({ label, href, menu }) =>
            menu ? (
              <DrawerGroup key={label} label={label}>
                {menu.groups
                  .flatMap(({ links }) => links)
                  .map((link) => (
                    <DrawerItem key={link.href} href={link.href}>
                      {link.label}
                    </DrawerItem>
                  ))}
              </DrawerGroup>
            ) : (
              <DrawerItem key={label} href={href}>
                {label}
              </DrawerItem>
            ),
          )}
        </DrawerMenu>
      </Drawer>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        放别的内容
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        label="筛选"
        header={<h2 className="text-ui-xl font-ui-bold">筛选</h2>}
        footer={<Button onClick={() => setOpen(false)}>看 12 条结果</Button>}
        classNames={{ panel: "ui-tablet:w-100", content: "px-4" }}
      >
        <p className="text-ui-md text-ui-text-secondary">
          开关由外面管，宽度和留白也改过。窗口变宽时不会自己收起。
        </p>
      </Drawer>
    </div>
  );
}
