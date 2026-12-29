import type { Screens } from "../names";
import { EditorWindow } from "./editor-window";

export default {
  编辑器_文档: () => <EditorWindow />,
  编辑器_查找和替换: () => <EditorWindow find={{ query: "报名", replacement: "登记" }} />,
  编辑器_没保存: () => <EditorWindow unsaved />,
  编辑器_分屏: () => <EditorWindow split />,
  编辑器_命令面板: () => <EditorWindow palette={{ defaultOpen: true, defaultQuery: "会议" }} />,
} satisfies Screens;
