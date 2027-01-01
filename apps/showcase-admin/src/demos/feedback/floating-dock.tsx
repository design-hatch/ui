import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { FloatingDock, FloatingPanel } from "@ui/admin/floating-dock";
import { IconButton } from "@ui/admin/icon-button";
import { Row } from "../../row";

const text = "text-ui-sm text-ui-text-secondary";

export function FloatingDockDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Row label="面板">
        <FloatingPanel open label="样子" className="w-80 gap-1 p-4">
          <p className="text-ui-md font-ui-semibold text-ui-text-primary">浮在页面上的一块</p>
          <p className={text}>没有遮罩，里面放什么自己排。</p>
        </FloatingPanel>
      </Row>
      <Row label="停在右下角">
        <Button variant="outline" onClick={() => setOpen(!open)}>
          {open ? "收走" : "打开"}
        </Button>
        <FloatingDock>
          <FloatingPanel open={open} label="停在右下角的例子" className="w-80 p-4">
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 text-ui-md font-ui-semibold text-ui-text-primary">
                页面照常能操作
              </p>
              <IconButton icon={X} label="关闭" size="sm" onClick={() => setOpen(false)} />
            </div>
            <p className={text}>关上时，焦点回到打开它的按钮。</p>
          </FloatingPanel>
        </FloatingDock>
      </Row>
    </>
  );
}
