import { useState } from "react";
import { BulkActionBar } from "@/components/ui/bulk-action-bar";
import { Button } from "@/components/ui/button";

export function BulkActionBarDemo() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex flex-col items-start gap-4">
      <Button variant="outline" onClick={() => setCount(count ? 0 : 3)}>
        {count ? "取消勾选" : "勾选 3 项"}
      </Button>
      <BulkActionBar
        count={count}
        total={1284}
        all={count === 1284}
        onSelectAll={() => setCount(1284)}
        onSelectPage={() => setCount(20)}
        onClear={() => setCount(0)}
      >
        <Button variant="outline" size="sm">
          修改状态
        </Button>
        <Button variant="outline" size="sm">
          导出
        </Button>
        <Button variant="danger" size="sm">
          删除
        </Button>
      </BulkActionBar>
    </div>
  );
}
