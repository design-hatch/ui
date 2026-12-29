import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
import { ActionRow } from "@/components/ui/action-row";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { useFocusKeep } from "@/components/ui/focus-return";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { downloadText } from "./download";
import type { DownloadTask } from "./download-task";
import { WindowHeading } from "./window-heading";

export type Release = {
  /** 例如 2.5.0 */
  version: string;
  /** 更新内容，一条一句 */
  notes: readonly string[];
};

/** 按钮换了以后，这么多毫秒里的点按不算：那一下是冲着原来的按钮去的 */
const SETTLE = 500;

/** 更新窗口的样子：标题、中间的更新内容、最下面一排按钮 */
function UpdateBody({
  title,
  description,
  notes,
  progress,
  actions,
}: {
  title: string;
  description: string;
  notes: readonly string[];
  progress?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 p-6">
      <WindowHeading title={title}>{description}</WindowHeading>
      {progress}
      <ScrollArea
        label="更新内容"
        className="min-h-0 flex-1 rounded-ui-lg bg-ui-bg-page forced-colors:outline"
      >
        <div className="flex flex-col gap-2 p-4 text-ui-sm select-text">
          <h2 className="font-semibold">更新内容</h2>
          <ul className="flex flex-col gap-2">
            {notes.map((note, index) => (
              // 几条可能写得一样，也不会换顺序
              <li key={index} className="flex gap-2">
                <span aria-hidden className="text-ui-text-secondary">
                  •
                </span>
                <span className="min-w-0 wrap-anywhere">{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </ScrollArea>
      <div className="flex shrink-0 items-center gap-2">{actions}</div>
    </div>
  );
}

/** 有新版本。不打断正在做的事：可以晚点再说，也可以跳过这一版 */
export function UpdateAvailable({
  release,
  current,
  onDownload,
  onLater,
  onSkip,
}: {
  release: Release;
  /** 现在用的版本 */
  current: string;
  onDownload: () => void;
  onLater: () => void;
  /** 这一版以后都不再提醒 */
  onSkip: () => void;
}) {
  return (
    <UpdateBody
      title={`有新版本 ${release.version}`}
      description={`现在用的是 ${current}，安装大约需要 1 分钟。`}
      notes={release.notes}
      actions={
        <>
          <Button variant="ghost" onClick={onSkip}>
            跳过这个版本
          </Button>
          <ActionRow
            className="ml-auto"
            primary={<Button onClick={onDownload}>下载</Button>}
            cancel={
              <Button variant="secondary" onClick={onLater}>
                稍后提醒
              </Button>
            }
          />
        </>
      }
    />
  );
}

/** 正在下载，下完换成“下载好了”。断了从断开的地方接着下。真的在下的是 task，这里只是看着它 */
export function UpdateDownload({
  release,
  total,
  task,
  onCancel,
  onBackground,
  onInstall,
}: {
  release: Release;
  /** 安装包多大，单位字节。服务器没说时不传，只写下了多少 */
  total?: number;
  /** 用 createDownload 建，放在窗口外面 */
  task: DownloadTask;
  /** 不下了。task 已经停下 */
  onCancel: () => void;
  /** 收起窗口，task 接着下；下载好以后是“稍后安装” */
  onBackground: () => void;
  /** 重启应用，装上新版本 */
  onInstall: () => void;
}) {
  const { loaded, speed, status, failure } = useSyncExternalStore(
    task.subscribe,
    task.get,
    task.get,
  );
  const { version, notes } = release;
  const cancelButton = useRef<HTMLButtonElement>(null);
  const row = useRef<HTMLDivElement>(null);
  // 停着的按钮换掉了：停到放弃的那一个上，再按回车也不会马上重启
  const keep = useFocusKeep(row, () => cancelButton.current);
  const changed = useRef(0);
  useEffect(() => {
    changed.current = performance.now();
  }, [status]);
  /** 刚好下完的那一刻点“在后台下载”，不会变成重启 */
  const settled = (run: () => void) => () => {
    if (performance.now() - changed.current > SETTLE) run();
  };
  const stop = () => {
    task.cancel();
    onCancel();
  };
  const looks = {
    running: {
      title: `正在下载 ${version}`,
      description: "可以继续使用，下载完再决定什么时候安装。",
      label: downloadText(loaded, total, speed),
      state: "running",
      primary: { label: "在后台下载", onClick: onBackground },
      cancel: { label: "取消", onClick: stop },
    },
    failed: {
      title: `没有下载完 ${version}`,
      description: `${failure}，重试时从断开的地方接着下载。`,
      label: downloadText(loaded, total),
      state: "error",
      primary: { label: "重试", onClick: task.retry },
      cancel: { label: "取消", onClick: stop },
    },
    done: {
      title: `${version} 下载好了`,
      description: "重新打开应用后就是新版本，安装大约需要 1 分钟。",
      label: downloadText(total ?? loaded, total),
      state: "success",
      primary: { label: "重启并安装", onClick: onInstall },
      cancel: { label: "稍后安装", onClick: onBackground },
    },
  } as const;
  const { title, description, label, state, primary, cancel } = looks[status];
  return (
    <UpdateBody
      title={title}
      description={description}
      notes={notes}
      progress={
        <ProgressBar
          label={label}
          value={status === "done" ? 100 : total ? (loaded / total) * 100 : null}
          state={state}
        />
      }
      actions={
        <div ref={row} {...keep} className="ml-auto">
          <ActionRow
            primary={
              <Button
                key={status}
                variant={status === "done" ? "primary" : "secondary"}
                onClick={settled(primary.onClick)}
              >
                {primary.label}
              </Button>
            }
            cancel={
              <Button ref={cancelButton} variant="ghost" onClick={settled(cancel.onClick)}>
                {cancel.label}
              </Button>
            }
          />
        </div>
      }
    />
  );
}

/** 换到别的窗口以后才下载好的，放在主窗口顶部，关掉或者重启以前一直在 */
export function UpdateReady({
  onRestart,
  onClose,
}: {
  onRestart: () => void;
  onClose: () => void;
}) {
  return (
    <Banner
      title="新版本已准备好"
      description="重启后生效，大约需要 1 分钟。"
      action={
        <Button variant="ghost" size="sm" onClick={onRestart}>
          立即重启
        </Button>
      }
      onClose={onClose}
    />
  );
}
