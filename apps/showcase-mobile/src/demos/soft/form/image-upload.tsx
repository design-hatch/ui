import { useEffect, useState } from "react";
import { ImageUpload, type UploadImage } from "@ui/mobile-soft/image-upload";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const HELPER = "支持 JPG、PNG，单张不超过 10 MB";
const MAX = 6;
const nothing = () => {};

const sample = (id: number, state: UploadImage["state"], progress?: number): UploadImage => ({
  id: String(id),
  source: SAMPLE_IMAGE,
  state,
  progress,
});
const EXAMPLES: [string, UploadImage[]][] = [
  [
    "上传中",
    [sample(1, "done"), sample(2, "done"), sample(3, "uploading", 60), sample(4, "waiting")],
  ],
  ["有失败", [sample(1, "done"), sample(2, "error"), sample(3, "done")]],
];

/** 假装在上传：一次传一张，第二张第一次会失败 */
function useFakeUpload() {
  const [images, setImages] = useState<UploadImage[]>([]);
  const [next, setNext] = useState(1);
  const [retried, setRetried] = useState(false);
  const busy = images.some(({ state }) => state === "waiting" || state === "uploading");
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => {
      setImages((all) => {
        const at = all.findIndex(({ state }) => state === "waiting" || state === "uploading");
        return all.map((image, index) => {
          if (index !== at) return image;
          const progress = (image.progress ?? 0) + 7;
          if (image.id === "2" && !retried && progress > 50) return { ...image, state: "error" };
          return progress >= 100
            ? { ...image, state: "done" }
            : { ...image, state: "uploading", progress };
        });
      });
    }, 150);
    return () => clearInterval(timer);
  }, [busy, retried]);

  return {
    images,
    onAdd: () => {
      setImages([...images, sample(next, "waiting")]);
      setNext(next + 1);
    },
    onRemove: (id: string) => setImages(images.filter((image) => image.id !== id)),
    onRetry: (id: string) => {
      setRetried(true);
      setImages(
        images.map((image) =>
          image.id === id ? { ...image, state: "waiting", progress: 0 } : image,
        ),
      );
    },
  };
}

export function ImageUploadDemo() {
  const upload = useFakeUpload();
  return (
    <Section title="图片上传">
      <ImageUpload
        {...upload}
        label="点一点：第二张会失败一次"
        max={MAX}
        helper={HELPER}
        testID="image-upload"
      />
      {EXAMPLES.map(([label, images]) => (
        <ImageUpload
          key={label}
          label={label}
          images={images}
          max={MAX}
          helper={HELPER}
          onAdd={nothing}
          onRemove={nothing}
          onRetry={nothing}
        />
      ))}
      <ImageUpload
        label="禁用"
        images={[sample(1, "done")]}
        max={MAX}
        helper={HELPER}
        disabled
        onAdd={nothing}
        onRemove={nothing}
        onRetry={nothing}
      />
      <ImageUpload
        label="没填"
        images={[]}
        max={MAX}
        error="请至少上传 1 张"
        onAdd={nothing}
        onRemove={nothing}
        onRetry={nothing}
      />
    </Section>
  );
}
