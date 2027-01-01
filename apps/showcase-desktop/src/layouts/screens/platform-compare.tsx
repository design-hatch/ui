import type { ReactNode } from "react";
import { ActionRow } from "@ui/desktop/action-row";
import { Button } from "@ui/desktop/button";
import { Kbd } from "@ui/desktop/kbd";
import { type Platform, PlatformProvider, usePlatform } from "@ui/desktop/platform";
import { WindowControls } from "@ui/desktop/window-controls";
import { SystemNotification } from "../../stage/system-notification";
import { commandLabel, commandOf, type CommandId } from "../commands";

/** 菜单里的一行。真的菜单项离不开弹出来的菜单，这里只画样子，名称和按键从命令表里取 */
function CommandRow({ id }: { id: CommandId }) {
  const { icon: Icon, shortcut } = commandOf(id);
  return (
    <div className="flex h-8 w-65 items-center gap-2 px-2 text-ui-sm text-ui-text-primary">
      {Icon && <Icon size={16} className="shrink-0 text-ui-text-secondary" />}
      <span className="flex-1">{commandLabel(id, usePlatform())}</span>
      {shortcut && <Kbd type="plain" shortcut={shortcut} />}
    </div>
  );
}

/** 对话框同一时间只能开一个，两个平台要并排，所以照着画一份。按钮的先后是真的组件排的 */
const SaveDialog = () => (
  <div className="w-100 rounded-ui-2xl bg-ui-bg-raised ground-ui-raised p-6 shadow-ui-md forced-colors:border">
    <p className="text-ui-lg font-ui-semibold text-ui-text-primary">要保存对“项目计划”的更改吗？</p>
    <p className="mt-1 text-ui-sm text-ui-text-secondary">不保存的话，这次的改动会丢失。</p>
    <ActionRow
      className="pt-5"
      primary={<Button>保存</Button>}
      cancel={<Button variant="secondary">取消</Button>}
      other={<Button variant={usePlatform() === "mac" ? "danger" : "secondary"}>不保存</Button>}
    />
  </div>
);

type Row = {
  part: string;
  sample: ReactNode;
  /** 样子点不了，差在哪里写给读屏 */
  about: Record<Platform, string>;
  /** 自己有影子的，上下多留一点 */
  tall?: boolean;
};

const ROWS: readonly Row[] = [
  {
    part: "窗口按钮",
    sample: <WindowControls />,
    about: {
      mac: "左上角三个圆钮：关闭、最小化、缩放",
      windows: "右上角三个方按钮：最小化、最大化、关闭",
    },
  },
  {
    part: "菜单项",
    sample: <CommandRow id="rename" />,
    about: { mac: "重命名，回车", windows: "重命名，F2" },
  },
  {
    part: "快捷键",
    sample: <CommandRow id="delete" />,
    about: { mac: "删除，⌘⌫，写符号，中间不加号", windows: "删除，Delete，写全键名" },
  },
  {
    part: "按键提示",
    sample: <Kbd shortcut="mod+shift+k" />,
    about: { mac: "⇧⌘K", windows: "Ctrl+Shift+K" },
  },
  {
    part: "对话框",
    sample: <SaveDialog />,
    about: {
      mac: "主要按钮在最右，“不保存”单独在最左，红色",
      windows: "主要按钮在左，“取消”在最右，“不保存”在中间",
    },
    tall: true,
  },
  {
    part: "系统通知",
    sample: <SystemNotification title="李四评论了会议记录" body="第二部分的数据要再核对一下。" />,
    about: {
      mac: "左边是应用图标，操作收在系统的菜单里",
      windows: "上面写应用名，下面两个按钮",
    },
    tall: true,
  },
];

const SIDES = [
  { platform: "mac", name: "macOS" },
  { platform: "windows", name: "Windows" },
] as const;

/** 两个平台不一样的几处，一行一样，左右对着看。都只是样子，点不了 */
export const PlatformCompare = () => (
  // 描边画在里面，内边距少写 1，内容才停在 32 和 16
  <main className="h-full overflow-auto rounded-ui-lg border border-ui-border-default bg-ui-bg-surface ground-ui-surface px-7.75 py-3.75">
    <h1 className="sr-only">macOS 和 Windows 的差别</h1>
    <table className="w-full min-w-255 table-fixed text-left text-ui-sm text-ui-text-primary">
      <thead>
        <tr className="border-b border-ui-border-subtle">
          <th scope="col" className="w-26 py-3 font-ui-regular text-ui-text-secondary">
            部件
          </th>
          {SIDES.map(({ platform, name }) => (
            <th key={platform} scope="col" className="py-3 font-ui-semibold not-last:w-120">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map(({ part, sample, about, tall }) => (
          <tr key={part} className="border-b border-ui-border-subtle last:border-b-0">
            <th scope="row" className="font-ui-medium">
              {part}
            </th>
            {SIDES.map(({ platform }) => (
              <td key={platform} className={tall ? "py-4" : "py-3"}>
                <span className="sr-only">{about[platform]}</span>
                {/* Windows 的样子看外面有没有这个属性。整页按 macOS 打开，见 screen-setup.ts */}
                <div inert data-platform={platform} className="flex">
                  <PlatformProvider platform={platform}>{sample}</PlatformProvider>
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </main>
);
