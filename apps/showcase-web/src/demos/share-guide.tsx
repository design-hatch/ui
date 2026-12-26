import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShareGuide } from "@/components/ui/share-guide";

/** 只用在聊天软件里打开的 H5，按手机宽度看 */
export function ShareGuideDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex">
      <Button variant="elevated" onClick={() => setOpen(true)}>
        分享给朋友
      </Button>
      <ShareGuide open={open} onOpenChange={setOpen} />
    </div>
  );
}
