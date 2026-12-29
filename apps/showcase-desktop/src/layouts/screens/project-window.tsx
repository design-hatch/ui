import { useRouterState } from "@tanstack/react-router";
import { SWATCHES } from "../../samples/canvas-colors";
import { PLAN } from "../../samples/files-folders";
import { NOW } from "../../samples/now";
import { FileBrowser } from "../file-browser";
import { FileInspector } from "../file-inspector";
import { kindOf } from "../files";
import { useFiles } from "../use-files";
import { useKept } from "../use-kept";
import { InWindow, notYet } from "./in-window";
import { useFakeFiles } from "./use-fake-files";
import { useCameAgain, useGo } from "./use-go";

/** 项目计划和它的窗口，右边是检查器，用示例数据。带检查器和全屏两屏都是它 */
export function ProjectWindow({ fullScreen }: { fullScreen?: boolean }) {
  const go = useGo();
  const asked = useRouterState({ select: ({ location }) => location.state.file });
  const [query, setQuery] = useKept("query", "");
  const { items, changes } = useFakeFiles(PLAN);
  const files = useFiles({
    items,
    folder: "plan",
    selected: [asked ?? "cover"],
    query: query.trim(),
    onClearQuery: () => setQuery(""),
    now: NOW,
    ...changes,
  });
  useCameAgain(({ file }) => file && files.reveal(file));
  return (
    <InWindow
      current="plan"
      fullScreen={fullScreen}
      search={{ value: query, onValueChange: setQuery }}
      inspector={<FileInspector files={files} swatches={SWATCHES} className="h-full w-full!" />}
    >
      <FileBrowser
        title="项目计划"
        inspector
        files={files}
        onOpenFile={(item) => (kindOf(item) === "text" ? go("内容_详情") : notYet())}
        onOpenFolder={({ id }) => (id === "plan-meetings" ? go("内容_文件管理") : notYet())}
        onSearchAll={() => go("主窗口_双栏", { query })}
        onMore={notYet}
      />
    </InWindow>
  );
}
