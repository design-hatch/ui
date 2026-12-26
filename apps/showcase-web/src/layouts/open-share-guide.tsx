"use client";

import { useState } from "react";
import { ShareGuide } from "@/components/ui/share-guide";

/** 打开页面就出现的分享引导，关掉以后不再出现 */
export function OpenShareGuide() {
  const [open, setOpen] = useState(true);
  return <ShareGuide open={open} onOpenChange={setOpen} />;
}
