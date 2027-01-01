import { useEffect, useState } from "react";
import { Button } from "@ui/desktop/button";
import { type Transfer, TransferItem, TransferPanel } from "../../components/transfer-panel";
import { Row } from "../../row";

const TRANSFER_MB = 1024 * 1024;
const TRANSFER_VIDEO = {
  name: "演示视频.mp4",
  loaded: 12.4 * TRANSFER_MB,
  total: 32 * TRANSFER_MB,
};
const TRANSFER_STATES: [string, Transfer][] = [
  ["等待中", { key: "waiting", name: "演示视频.mp4", state: "waiting" }],
  ["进行中", { key: "running", ...TRANSFER_VIDEO, state: "running", remaining: 8 }],
  ["已暂停", { key: "paused", ...TRANSFER_VIDEO, state: "paused" }],
  ["已完成", { key: "done", ...TRANSFER_VIDEO, state: "done" }],
  ["失败", { key: "error", ...TRANSFER_VIDEO, state: "error", error: "网络中断" }],
  [
    "算不出进度",
    {
      key: "unknown",
      name: "全部对话.zip",
      state: "running",
      detail: "正在打包，已经写入 86 个文件",
    },
  ],
  [
    "名称很长",
    {
      ...TRANSFER_VIDEO,
      key: "long",
      name: "2026 年第四季度产品发布会现场录像（未剪辑完整版本）.mp4",
      state: "error",
      error: "磁盘空间不够，至少还要 20 MB，清理以后再试",
    },
  ],
];
const TRANSFER_PANEL: Transfer[] = [
  { key: "video", ...TRANSFER_VIDEO, state: "running", remaining: 8 },
  { key: "cover", name: "封面图.png", state: "waiting", total: 8.6 * TRANSFER_MB },
  { key: "plan", name: "项目计划.pdf", state: "done", total: 2.4 * TRANSFER_MB },
];
const transferNothing = () => {};
const TRANSFER_ACTIONS = {
  onPause: transferNothing,
  onResume: transferNothing,
  onCancel: transferNothing,
  onRetry: transferNothing,
  onReveal: transferNothing,
};

const TRANSFER_QUEUE: Transfer[] = [
  { key: "1", name: "演示视频.mp4", state: "waiting", loaded: 0, total: 32 * TRANSFER_MB },
  { key: "2", name: "封面图.png", state: "waiting", loaded: 0, total: 8.6 * TRANSFER_MB },
  { key: "3", name: "预算.xlsx", state: "waiting", loaded: 0, total: 640 * 1024 },
  { key: "4", name: "录音.m4a", state: "waiting", loaded: 0, total: 24 * TRANSFER_MB },
  { key: "5", name: "项目计划.pdf", state: "waiting", loaded: 0, total: 2.4 * TRANSFER_MB },
  { key: "6", name: "素材.zip", state: "waiting", loaded: 0, total: 48 * TRANSFER_MB },
];
/** 每秒传多少 */
const TRANSFER_SPEED = 8 * TRANSFER_MB;

/** 走一步：同时传两个，fail 里的传到一半会断 */
function transferStep(items: readonly Transfer[], fail: ReadonlySet<string>): Transfer[] {
  let room = 2 - items.filter(({ state }) => state === "running").length;
  return items.map((item) => {
    const { key, state, loaded = 0, total = 0 } = item;
    if (state === "waiting" && room > 0) {
      room -= 1;
      return { ...item, state: "running" };
    }
    if (state !== "running") return item;
    const next = Math.min(total, loaded + TRANSFER_SPEED / 4);
    if (fail.has(key) && next > total / 2) return { ...item, state: "error", error: "网络中断" };
    return next >= total
      ? { ...item, loaded: total, state: "done" }
      : { ...item, loaded: next, remaining: (total - next) / TRANSFER_SPEED };
  });
}

function TransferLive() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Transfer[]>([]);
  const [fail, setFail] = useState<ReadonlySet<string>>(new Set());
  const [said, setSaid] = useState("");
  const busy = items.some(({ state }) => state === "running" || state === "waiting");
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setItems((now) => transferStep(now, fail)), 250);
    return () => clearInterval(timer);
  }, [busy, fail]);
  const change = (keys: readonly string[], to: Partial<Transfer>) =>
    setItems((now) => now.map((item) => (keys.includes(item.key) ? { ...item, ...to } : item)));
  const start = (broken: string[]) => {
    setFail(new Set(broken));
    setItems(TRANSFER_QUEUE);
    setOpen(true);
  };
  return (
    <div className="relative flex h-96 w-full items-start gap-3">
      <Button onClick={() => start([])}>全部传得完</Button>
      <Button variant="secondary" onClick={() => start(["2", "4"])}>
        有两个会失败
      </Button>
      <Button variant="ghost" onClick={() => setOpen(true)} disabled={open || items.length === 0}>
        再打开
      </Button>
      <span className="pt-1.5 text-ui-sm text-ui-text-secondary">{said}</span>
      <TransferPanel
        className="absolute right-0 bottom-0"
        open={open}
        onOpenChange={setOpen}
        transfers={items}
        onPause={(keys) => change(keys, { state: "paused" })}
        onResume={(keys) => change(keys, { state: "waiting" })}
        onRetry={(keys) => {
          setFail(new Set());
          change(keys, { state: "waiting", loaded: 0 });
        }}
        onCancel={(keys) => setItems((now) => now.filter(({ key }) => !keys.includes(key)))}
        onReveal={(key) => setSaid(`打开了第 ${key} 个的位置`)}
      />
    </div>
  );
}

export function TransferPanelDemo() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <Row label="传输项">
        <ul className="flex flex-wrap gap-6 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-3 shadow-ui-sm">
          {TRANSFER_STATES.map(([label, transfer]) => (
            <TransferItem key={label} transfer={transfer} className="w-86" {...TRANSFER_ACTIONS} />
          ))}
        </ul>
      </Row>
      <Row label="展开和收起">
        <div className="flex flex-wrap items-start gap-12">
          <TransferPanel
            transfers={TRANSFER_PANEL}
            open={shown}
            onOpenChange={setShown}
            {...TRANSFER_ACTIONS}
          />
          <TransferPanel
            transfers={TRANSFER_PANEL}
            open={shown}
            onOpenChange={setShown}
            defaultCollapsed
            {...TRANSFER_ACTIONS}
          />
        </div>
      </Row>
      <Row label="能操作的">
        <TransferLive />
      </Row>
    </>
  );
}
