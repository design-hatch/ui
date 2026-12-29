import type { Screens } from "../names";
import { ProjectWindow } from "./project-window";

export default {
  主窗口_带检查器: () => <ProjectWindow />,
  窗口缩放_全屏: () => <ProjectWindow fullScreen />,
} satisfies Screens;
