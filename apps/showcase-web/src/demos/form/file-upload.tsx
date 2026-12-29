import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileUpload, type UploadFile } from "@/components/ui/file-upload";
import { submitted } from "../../surfaces";

const RULES = { accept: ".pdf,.doc,.docx,image/*", maxMB: 20 };
const MB = 1024 * 1024;

/** 假装在上传：名字里带“失败”的，第一次会传到一半断开 */
function useUploads(initial: UploadFile[] = []) {
  const [files, setFiles] = useState(initial);
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());
  useEffect(() => () => timers.current.forEach(clearInterval), []);
  const change = (id: string, next: Partial<UploadFile>) =>
    setFiles((now) => now.map((file) => (file.id === id ? { ...file, ...next } : file)));
  const stop = (id: string) => clearInterval(timers.current.get(id));
  const start = (id: string, fails: boolean) => {
    let progress = 0;
    stop(id);
    const timer = setInterval(() => {
      progress += 10;
      if (fails && progress > 50)
        change(id, { state: "error", error: "网络中断，没有传完", progress });
      else change(id, { state: progress < 100 ? "uploading" : "done", progress });
      if (progress >= 100 || (fails && progress > 50)) stop(id);
    }, 200);
    timers.current.set(id, timer);
  };
  return {
    files,
    onSelect: (picked: File[]) => {
      const added = picked.map(({ name, size }) => ({ id: crypto.randomUUID(), name, size }));
      setFiles((now) => [
        ...now,
        ...added.map((file) => ({ ...file, state: "uploading" as const, progress: 0 })),
      ]);
      for (const { id, name } of added) start(id, name.includes("失败"));
    },
    onRemove: (id: string) => {
      stop(id);
      setFiles((now) => now.filter((file) => file.id !== id));
    },
    onRetry: (id: string) => {
      change(id, { state: "uploading", progress: 0 });
      start(id, false);
    },
    clear: () => setFiles([]),
  };
}

const none = { files: [], onSelect: () => {}, onRemove: () => {} };

export function FileUploadDemo() {
  const { clear: _, ...free } = useUploads();
  const { clear: __, ...listed } = useUploads([
    { id: "a", name: "需求说明.pdf", size: 2.4 * MB, state: "done" },
    { id: "b", name: "现场照片.jpg", size: 3.1 * MB, state: "uploading", progress: 45 },
    {
      id: "c",
      name: "2026 年第四季度复盘和明年第一季度的安排（最终版，已经和各部门确认过）.docx",
      size: 0.6 * MB,
      state: "error",
      error: "网络中断，没有传完",
    },
  ]);
  const { clear, ...sent } = useUploads();
  const [result, setResult] = useState("");
  return (
    <div className="grid grid-cols-1 items-start gap-8 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
      <FileUpload label="附件，可以试着选和拖" {...RULES} {...free} />
      <FileUpload label="已有文件" {...RULES} {...listed} />
      <FileUpload
        label="错误"
        {...RULES}
        {...none}
        error="“录屏.mov”格式不支持，请换成 PDF、Word 或图片"
      />
      <FileUpload label="禁用" {...RULES} {...none} disabled />
      <form
        className="flex flex-col items-start gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setResult(submitted(event.currentTarget));
        }}
        onReset={() => {
          clear();
          setResult("");
        }}
      >
        <FileUpload
          label="放在表单里，必须选，最多 2 个"
          {...RULES}
          {...sent}
          max={2}
          name="attachment"
          required
        />
        <div className="flex gap-3">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="elevated">
            重置
          </Button>
        </div>
        <output className="text-ui-sm wrap-anywhere whitespace-pre-line text-ui-text-secondary">
          {result}
        </output>
      </form>
    </div>
  );
}
