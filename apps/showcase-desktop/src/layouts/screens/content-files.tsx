import type { Screens } from "../names";
import { FileBrowserWindow } from "./file-browser-window";
import { MediaLibraryWindow } from "./media-library-window";
import { ProjectDetailWindow } from "./project-detail-window";

export default {
  内容_详情: () => <ProjectDetailWindow />,
  内容_文件管理: () => <FileBrowserWindow />,
  内容_拖入文件: () => <FileBrowserWindow dragging />,
  内容_媒体库: () => <MediaLibraryWindow />,
} satisfies Screens;
