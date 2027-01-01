import { FileText, Image, Search, Sheet } from "lucide-react";
import type { CSSProperties } from "react";
import { FileItem } from "@ui/desktop/file-item";
import { Kbd } from "@ui/desktop/kbd";
import { cx } from "@ui/desktop/lib";
import { RadioGroup } from "@ui/desktop/radio";
import { SettingRow } from "@ui/desktop/setting-row";
import { StatusIcon } from "@ui/desktop/status-icon";
import { Switch } from "@ui/desktop/switch";
import { useShortcutOf } from "./commands";
import { floatingWindow } from "./floating-window";
import type { GuidePage } from "./guide";

export type Appearance = "system" | "light" | "dark";
export type GuideSettings = {
  appearance: Appearance;
  onAppearanceChange: (appearance: Appearance) => void;
  /** 开机时启动 */
  autoStart: boolean;
  onAutoStartChange: (on: boolean) => void;
};

/** 三页的内容：拖进来就保存、用快捷键找、选外观 */
export const guidePages = ({
  photo,
  ...settings
}: GuideSettings & {
  /** 第一页插图里的照片 */
  photo: string;
}): readonly GuidePage[] => [
  {
    title: "把文件拖进来就能保存",
    description: "文档、图片和表格都放在一个地方，换一台电脑登录也能看到。",
    art: (
      <>
        <FileItem
          name="封面图.png"
          detail="8.6 MB"
          src={photo}
          className="pointer-events-none w-38 bg-ui-bg-surface shadow-ui-md forced-colors:outline"
        />
        <div
          className={cx(
            // 文件那张卡片写了定位，这里也写，不然会被它的影子盖住
            "relative flex min-h-10 items-center gap-2 rounded-ui-lg bg-ui-bg-raised ground-ui-raised py-2 pr-4 pl-3 text-ui-sm font-ui-medium",
            floatingWindow,
          )}
        >
          <StatusIcon tone="success" />
          已保存
        </div>
      </>
    ),
  },
  {
    title: "想找什么，写几个字",
    description: (
      <>
        在哪里都能按 <PaletteKeys /> 打开命令面板，找文档、换设置都不用离开键盘。
      </>
    ),
    art: <PaletteArt />,
  },
  {
    title: "选一个喜欢的外观",
    description: "以后可以在偏好设置里修改。",
    children: <Preferences {...settings} />,
  },
];

/** 打开命令面板的快捷键，改过的写改过的 */
function PaletteKeys() {
  const shortcut = useShortcutOf()("palette");
  return shortcut && <Kbd shortcut={shortcut} className="align-middle" />;
}

const FOUND = [
  { icon: FileText, name: "项目计划" },
  { icon: Sheet, name: "项目预算" },
  { icon: Image, name: "项目封面图" },
];

/** 画一个小的命令面板 */
const PaletteArt = () => (
  <div className="flex w-64 flex-col rounded-ui-lg bg-ui-bg-raised ground-ui-raised text-ui-sm shadow-ui-md forced-colors:outline">
    <div className="flex h-11 items-center gap-2 border-b border-ui-border-subtle px-4">
      <Search size={16} className="text-ui-text-tertiary" />
      项目
    </div>
    <div className="flex flex-col gap-0.5 p-2">
      {FOUND.map(({ icon: Icon, name }, index) => (
        <div
          key={name}
          className={cx(
            "flex h-8 items-center gap-2 rounded-ui-md px-2",
            index === 0 && "bg-ui-bg-selected font-ui-medium text-ui-brand-text",
          )}
        >
          <Icon size={16} className={cx(index > 0 && "text-ui-text-secondary")} />
          {name}
        </div>
      ))}
    </div>
  </div>
);

function Preferences({
  appearance,
  onAppearanceChange,
  autoStart,
  onAutoStartChange,
}: GuideSettings) {
  return (
    <>
      <RadioGroup<Appearance>
        label="外观"
        labelHidden
        value={appearance}
        onValueChange={onAppearanceChange}
        options={[
          { value: "system", label: "跟随系统", picture: <Preview /> },
          { value: "light", label: "浅色", picture: <Preview scheme="light" /> },
          { value: "dark", label: "深色", picture: <Preview scheme="dark" /> },
        ]}
      />
      <SettingRow
        title="开机时启动"
        description="登录系统后在后台运行，不弹出窗口"
        className="rounded-ui-lg bg-ui-bg-page ground-ui-page forced-colors:outline"
      >
        {(control) => (
          <Switch {...control} checked={autoStart} onCheckedChange={onAutoStartChange} />
        )}
      </SettingRow>
    </>
  );
}

/** 不管现在是深是浅，浅色这一格都是浅的。深色的写 dark 就行，浅色没有对应的类名 */
const LIGHT = {
  "--color-ui-bg-page": "var(--ui-palette-neutral-100)",
  "--color-ui-bg-surface": "var(--ui-palette-neutral-0)",
  "--color-ui-border-default": "var(--ui-palette-neutral-300)",
} as CSSProperties;

/** 露出左上角的一个小窗口。这几块颜色就是内容，高对比度下不换掉 */
const Preview = ({ scheme }: { scheme?: "light" | "dark" }) => (
  <div
    style={scheme === "light" ? LIGHT : undefined}
    className={cx(
      "h-22 pt-4 pl-4 forced-color-adjust-none",
      scheme ? "bg-ui-bg-page" : "bg-ui-bg-sunken",
      scheme === "dark" && "dark",
    )}
  >
    <div className="size-full rounded-tl-ui-md bg-ui-bg-surface" />
  </div>
);
