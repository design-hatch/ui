import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { SWATCHES } from "../../samples/canvas-colors";
import { POSTER } from "../../samples/canvas-poster";
import { fakeRequest } from "../../samples/fake-request";
import { CanvasPage } from "../canvas";
import { CanvasInspector } from "../canvas-inspector";
import { CanvasLayerTree } from "../canvas-layers";
import type { Layers } from "../canvas-model";
import type { Screens } from "../names";
import { UnsavedDialog } from "../save-dialogs";
import { useCanvas } from "../use-canvas";
import { useCanvasSave } from "../use-canvas-save";
import { useHere } from "../use-here";
import { InWindow, needsShell, notYet } from "./in-window";

/** 轻提示让开下面的工具条：工具条高 48，离窗口底边 12，再隔 12 */
const ABOVE_TOOLS = 72;

/** 设计稿里选中的是标题 */
const SELECTED = ["title"];

const TITLE = "海报";
const save = (_: Layers) => fakeRequest();

function CanvasWindow() {
  const canvas = useCanvas({ initial: POSTER, selected: SELECTED });
  const saving = useCanvasSave(canvas.layers, save);
  const here = useHere();
  const leaving = useRef(false);
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  // 关窗口、退出应用前，还没存的先存好，没存上的问一句
  const leave = async () => {
    if (leaving.current) return;
    leaving.current = true;
    const failed = await saving.settle();
    leaving.current = false;
    if (!here.current) return;
    if (!failed) return needsShell();
    setReason(failed);
    setAsking(true);
  };
  const groups = [
    {
      key: "layers",
      label: "图层",
      action: <IconButton icon={Plus} label="新建画框" size="sm" onClick={canvas.addFrame} />,
      content: <CanvasLayerTree canvas={canvas} />,
    },
  ];
  return (
    <InWindow
      title="应用名"
      groups={groups}
      inspector={<CanvasInspector canvas={canvas} swatches={SWATCHES} />}
      toastBottom={ABOVE_TOOLS}
      onClose={leave}
      actions={{ close: leave, quit: leave }}
    >
      <CanvasPage
        title={TITLE}
        canvas={canvas}
        save={saving.state}
        onSave={saving.save}
        onShare={notYet}
        onMore={notYet}
      />
      <UnsavedDialog
        open={asking}
        onOpenChange={setAsking}
        name={TITLE}
        reason={reason}
        onRetry={saving.settle}
        onDone={needsShell}
      />
    </InWindow>
  );
}

export default {
  编辑器_画布: CanvasWindow,
} satisfies Screens;
