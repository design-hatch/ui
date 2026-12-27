import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/components/ui/platform";
import { toast, Toaster } from "@/components/ui/toast";
import { WindowFrame } from "@/components/ui/window-frame";
import { Row } from "../row";

const TOAST_RESULTS: [string, () => void][] = [
  ["纯文字", () => toast.text("已复制链接")],
  ["成功", () => toast.success("已保存")],
  ["失败", () => toast.error("保存失败，请重试")],
  [
    "很长的字",
    () =>
      toast.error(
        "“第三季度项目计划和预算的说明（给李四看的那一版）.docx”没有保存，磁盘空间不够了，请先清理一些文件",
      ),
  ],
];

const toastExport = (settle: (exporting: ReturnType<typeof toast.loading>) => void) => () => {
  const exporting = toast.loading("正在导出…");
  setTimeout(() => settle(exporting), 2000);
};

const TOAST_WAITS: [string, () => void][] = [
  ["进行中，换成成功", toastExport((exporting) => exporting.success("已导出"))],
  ["进行中，换成失败", toastExport((exporting) => exporting.error("导出失败，请重试"))],
  ["进行中，直接关掉", toastExport((exporting) => exporting.close())],
];

/** 一个小窗口，里面的轻提示只出现在它自己里面 */
function ToastDemoWindow({ bottom, children }: { bottom?: number; children?: ReactNode }) {
  return (
    <div className="h-60 w-100">
      <WindowFrame platform={usePlatform()} active>
        <div className="flex flex-1 flex-col rounded-ui-xl bg-ui-bg-surface shadow-ui-sm">
          <div className="flex flex-1 items-center justify-center">
            <Button
              variant="secondary"
              onClick={() => toast.success(bottom ? "在状态栏上面" : "在窗口底部")}
            >
              在这个窗口里提示
            </Button>
          </div>
          {children}
        </div>
        <Toaster bottom={bottom} />
      </WindowFrame>
    </div>
  );
}

export function ToastDemo() {
  return (
    <>
      <Row label="结果">
        {TOAST_RESULTS.map(([label, onClick]) => (
          <Button key={label} variant="elevated" onClick={onClick}>
            {label}
          </Button>
        ))}
      </Row>
      <Row label="等结果">
        {TOAST_WAITS.map(([label, onClick]) => (
          <Button key={label} variant="elevated" onClick={onClick}>
            {label}
          </Button>
        ))}
      </Row>
      <Row label="窗口里">
        <ToastDemoWindow />
        <ToastDemoWindow bottom={60}>
          <div className="flex h-9 items-center border-t border-ui-border-default px-4 text-ui-xs text-ui-text-secondary">
            128 项
          </div>
        </ToastDemoWindow>
      </Row>
      <Toaster />
    </>
  );
}
