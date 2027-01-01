"use client";

import { useEffect, useState } from "react";

/**
 * 刚选的本机图片，还没有网址时先用它显示。网址由这里建，换了文件或从页面上拿掉时由这里释放，
 * 使用方只管把 File 传进来，不用自己调用 URL.createObjectURL
 */
export function useObjectUrl(file?: File): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!file) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(undefined);
    };
  }, [file]);
  return url;
}
