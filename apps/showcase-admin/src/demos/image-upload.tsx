import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { ImageUpload, type UploadImage } from "@/components/ui/image-upload";
import { Row } from "../row";
import { useFakeUpload } from "../samples/fake-upload";
import { PICTURES } from "../samples/pictures";

const STATES: readonly UploadImage[] = [
  { key: "done", name: "封面.jpg", state: "done", src: PICTURES[0] },
  { key: "waiting", name: "配图一.jpg", state: "waiting" },
  { key: "uploading", name: "配图二.png", state: "uploading", progress: 62 },
  { key: "unknown", name: "配图三.png", state: "uploading" },
  { key: "error", name: "配图四.png", state: "error", error: "网络中断了，请重试" },
  { key: "missing", name: "图片打不开.png", state: "done", src: "/missing.png" },
];
const SOME: readonly UploadImage[] = [
  { key: "a", name: "封面.jpg", state: "done", src: PICTURES[1] },
  { key: "b", name: "配图.jpg", state: "done", src: PICTURES[2] },
];
const ignore = () => {};

function Live() {
  const { items, add, remove, retry } = useFakeUpload<UploadImage>(SOME, (file) => ({ file }));
  const [viewing, setViewing] = useState<UploadImage>();
  const [open, setOpen] = useState(false);
  return (
    <>
      <ImageUpload
        value={items}
        maxMB={5}
        max={5}
        onSelect={add}
        onRemove={remove}
        onRetry={retry}
        onView={(key) => {
          setViewing(items.find((item) => item.key === key));
          setOpen(true);
        }}
      />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="查看图片"
        footer={<Button onClick={() => setOpen(false)}>关闭</Button>}
      >
        {viewing && <Large image={viewing} />}
      </Dialog>
    </>
  );
}

/** 大图由使用方显示。这里只有本机文件，现读成网址 */
function Large({ image: { name, src, file } }: { image: UploadImage }) {
  const [local, setLocal] = useState<string>();
  if (file && !local) {
    const reader = new FileReader();
    reader.onload = () => setLocal(String(reader.result));
    reader.readAsDataURL(file);
  }
  return <img src={local ?? src} alt={name} className="max-h-80 w-full object-contain" />;
}

export function ImageUploadDemo() {
  return (
    <>
      <Row label="可以操作">
        <Live />
      </Row>
      <Row label="各种状态">
        <ImageUpload
          value={STATES}
          onSelect={ignore}
          onRemove={ignore}
          onRetry={ignore}
          onView={ignore}
          description={false}
        />
      </Row>
      <Row label="放满了">
        <ImageUpload value={SOME} max={2} maxMB={5} onSelect={ignore} onRemove={ignore} />
      </Row>
      <Row label="表单里出错">
        <FormItem label="配图" required error="至少上传一张图片" className="w-80">
          <ImageUpload value={[]} maxMB={5} max={9} onSelect={ignore} />
        </FormItem>
      </Row>
      <Row label="禁用">
        <ImageUpload value={SOME} max={9} disabled onSelect={ignore} onView={ignore} />
      </Row>
    </>
  );
}
