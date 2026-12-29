import { fakeRequest } from "../../samples/fake-request";
import { PROJECT } from "../../samples/files-project";
import { ProjectDetail } from "../project-detail";
import { useKept } from "../use-kept";
import { InWindow, notYet } from "./in-window";
import { useGo } from "./use-go";

/** 项目详情和它的窗口，用示例数据 */
export function ProjectDetailWindow() {
  const go = useGo();
  const [project, setProject] = useKept("project", PROJECT);
  const [query, setQuery] = useKept("query", "");
  return (
    <InWindow current="plan" search={{ value: query, onValueChange: setQuery }}>
      <ProjectDetail
        project={project}
        parents={[
          { label: "项目", onSelect: () => go("主窗口_双栏") },
          { label: "项目计划", onSelect: () => go("主窗口_带检查器") },
        ]}
        onEdit={async (edit) => {
          const reason = await fakeRequest(300);
          if (!reason) setProject((now) => ({ ...now, ...edit }));
          return reason;
        }}
        onRemove={() => fakeRequest(800)}
        onRemoved={() => go("主窗口_带检查器")}
        query={query.trim()}
        onClearQuery={() => setQuery("")}
        onSearchAll={() => go("主窗口_双栏", { query })}
        onOpenFile={notYet}
        onMore={notYet}
      />
    </InWindow>
  );
}
