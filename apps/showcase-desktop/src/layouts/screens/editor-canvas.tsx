import { Plus } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { SWATCHES } from "../../samples/canvas-colors";
import { POSTER } from "../../samples/canvas-poster";
import { fakeRequest } from "../../samples/fake-request";
import { CanvasPage } from "../canvas";
import { CanvasInspector } from "../canvas-inspector";
import { CanvasLayerTree } from "../canvas-layers";
import type { Layers } from "../canvas-model";
import type { Screens } from "../names";
import { useCanvas } from "../use-canvas";
import { useCanvasSave } from "../use-canvas-save";
import { InWindow, notYet } from "./in-window";

/** 轻提示让开下面的工具条：工具条高 48，离窗口底边 12，再隔 12 */
const ABOVE_TOOLS = 72;

/** 设计稿里选中的是标题 */
const SELECTED = ["title"];

const save = (_: Layers) => fakeRequest();

function CanvasWindow() {
  const canvas = useCanvas({ initial: POSTER, selected: SELECTED });
  const saving = useCanvasSave(canvas.layers, save);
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
      history={false}
      groups={groups}
      inspector={<CanvasInspector canvas={canvas} swatches={SWATCHES} />}
      toastBottom={ABOVE_TOOLS}
    >
      <CanvasPage
        title="海报"
        canvas={canvas}
        save={saving.state}
        onSave={saving.save}
        onShare={notYet}
        onMore={notYet}
      />
    </InWindow>
  );
}

export default {
  编辑器_画布: CanvasWindow,
} satisfies Screens;
