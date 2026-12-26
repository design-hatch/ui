import { useEffect } from "react";
import { CONTENTS } from "../../samples/content";
import { NEWEST } from "../../samples/content-sets";
import { fakeRequest } from "../../samples/fake-request";
import { fakeRead, IMPORT_FILE, IMPORT_SCOPE } from "../../samples/import";
import { showTasks, TASKS } from "../../samples/tasks";
import { ContentList } from "../content-list";
import { ImportMembers } from "../import-members";
import { layoutHref, type Screens } from "../names";
import { TaskRecords } from "../task-records";
import { openBoard } from "../task-store";
import { EXPORTS } from "./exports";
import { Guarded } from "./guarded";
import { inFrame } from "./in-frame";
import { COMMON } from "./lists";
import { useTaskActions, useTasks } from "./tasks";
import { useGo } from "./use-go";

/** 三屏是同一个流程，只是打开时停在不同的一步 */
function Import({ step }: { step: 0 | 1 | 2 }) {
  const go = useGo();
  return (
    <Guarded>
      {(onUnsavedChange) => (
        <ImportMembers
          file={IMPORT_FILE}
          step={step}
          scope={IMPORT_SCOPE}
          onRead={fakeRead}
          onImport={() => fakeRequest(1600)}
          onDone={() => go("系统_成员")}
          onBack={() => go("系统_成员")}
          onUnsavedChange={onUnsavedChange}
        />
      )}
    </Guarded>
  );
}

const importing = (step: 0 | 1 | 2) => () =>
  inFrame(<Import step={step} />, {
    current: "people",
    crumbs: [
      { label: "成员" },
      { label: "全部成员", href: layoutHref("系统_成员") },
      { label: "导入成员" },
    ],
  });

/** 任务进度自己浮在右下角，这里只让它露出来 */
function WithTasks() {
  useEffect(() => {
    TASKS.change(openBoard);
    showTasks();
  }, []);
  return <ContentList {...COMMON} contents={CONTENTS} sort={NEWEST} />;
}

function Records() {
  useEffect(() => {
    showTasks();
  }, []);
  return <TaskRecords tasks={useTasks().tasks} {...useTaskActions()} />;
}

export const DATA = {
  数据_上传文件: importing(0),
  数据_核对数据: importing(1),
  数据_导入结果: importing(2),
  数据_导出: () =>
    inFrame(
      <ContentList
        {...COMMON}
        contents={CONTENTS}
        sort={NEWEST}
        selected={CONTENTS.slice(0, 3).map(({ id }) => id)}
        exports={{ ...EXPORTS, opened: true }}
      />,
    ),
  数据_任务进度: () => inFrame(<WithTasks />),
  数据_任务记录: () => inFrame(<Records />, { current: "", crumbs: [{ label: "任务记录" }] }),
} satisfies Screens;
