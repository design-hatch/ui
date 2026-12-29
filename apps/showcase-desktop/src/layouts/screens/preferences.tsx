import type { Screens } from "../names";
import { PreferencesWindow } from "./preferences-window";

export default {
  偏好设置_常规: () => <PreferencesWindow />,
  偏好设置_快捷键: () => (
    <PreferencesWindow
      category="hotkeys"
      // 新建文件夹和快速输入冲突，正在录“显示或隐藏主窗口”
      values={{ "new-folder": "mod+shift+k" }}
      recordFirst="toggle-window"
    />
  ),
  偏好设置_搜索设置: () => <PreferencesWindow query="通知" />,
} satisfies Screens;
