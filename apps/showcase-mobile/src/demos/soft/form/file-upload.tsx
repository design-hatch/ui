import { useEffect, useState } from "react";
import { View } from "react-native";
import { FileUpload, type UploadFile } from "@ui/mobile-soft/file-upload";
import { Text } from "@ui/mobile-soft/text";
import { SheetIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const HELPER = "支持 PDF、Word、Excel，单个不超过 20 MB";
const nothing = () => {};

const NOTES = { name: "会议记录.pdf", size: 2_400_000 };
const BUDGET = { name: "预算表.xlsx", size: 860_000, icon: SheetIcon };
const PLAN = { name: "活动方案（第三次修改后的最终确认稿）.docx", size: 1_100_000 };

/** 点“选择文件”依次添加。第二个传到一半会失败一次 */
const SAMPLES: Omit<UploadFile, "id">[] = [NOTES, BUDGET, PLAN];

type Item = UploadFile & { failOnce?: boolean };

function Interactive() {
  const [files, setFiles] = useState<readonly Item[]>([]);
  const [added, setAdded] = useState(0);
  const busy = files.some(({ state }) => state === "waiting" || state === "uploading");

  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => {
      setFiles((all) =>
        all.map((file): Item => {
          if (file.state === "waiting") return { ...file, state: "uploading", progress: 0 };
          if (file.state !== "uploading") return file;
          const progress = (file.progress ?? 0) + 15;
          if (file.failOnce && progress > 50) {
            return { ...file, state: "error", reason: "网络已断开", failOnce: false };
          }
          return progress >= 100 ? { ...file, state: "done" } : { ...file, progress };
        }),
      );
    }, 500);
    return () => clearInterval(timer);
  }, [busy]);

  return (
    <FileUpload
      label="附件，点按钮依次添加，第二个会失败一次"
      files={files}
      max={3}
      helper={HELPER}
      onAdd={() => {
        const sample = SAMPLES[added % SAMPLES.length] ?? NOTES;
        setAdded(added + 1);
        setFiles([
          ...files,
          { ...sample, id: String(added), state: "waiting", failOnce: sample === BUDGET },
        ]);
      }}
      onRetry={({ id }) =>
        setFiles(files.map((file) => (file.id === id ? { ...file, state: "waiting" } : file)))
      }
      onRemove={({ id }) => setFiles(files.filter((file) => file.id !== id))}
      testID="file-upload"
    />
  );
}

const STATES: { label: string; files: UploadFile[]; error?: string }[] = [
  {
    label: "等待中、上传中、已上传",
    files: [
      { ...NOTES, id: "1" },
      { ...BUDGET, id: "2", state: "uploading", progress: 62 },
      { ...PLAN, id: "3", state: "waiting" },
    ],
  },
  {
    label: "有失败",
    files: [
      { ...NOTES, id: "1" },
      { ...BUDGET, id: "2", state: "error", reason: "网络已断开" },
    ],
  },
  {
    label: "换掉名称下面那一行，没有大小的记录",
    files: [
      { ...NOTES, id: "1", note: "断在 0.8 / 2.4 MB，会自己接着传" },
      { id: "2", name: "三天前的记录.pdf" },
    ],
  },
  { label: "提交时检查出错", files: [], error: "至少上传一个文件" },
];

export function FileUploadDemo() {
  return (
    <Section title="文件上传">
      <Interactive />
      {STATES.map(({ label, files, error }) => (
        <View key={label} className="gap-2 pt-2">
          <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
          <FileUpload
            label="附件"
            files={files}
            max={3}
            helper={HELPER}
            error={error}
            onAdd={nothing}
            onRetry={nothing}
            onRemove={nothing}
          />
        </View>
      ))}
    </Section>
  );
}
