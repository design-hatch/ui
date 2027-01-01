import { Check, CloudAlert, CloudCheck, CloudOff, Download, RefreshCw } from "lucide-react";
import { type ReactNode, useState } from "react";
import { DropdownMenu, MenuChoices } from "@ui/desktop/dropdown-menu";
import { StatusBar, StatusBarItem, StatusBarProgress } from "@ui/desktop/status-bar";

/** 状态栏放在内容卡片最下面 */
const StatusBarCard = ({
  label,
  width = 640,
  children,
}: {
  label: string;
  width?: number;
  children: ReactNode;
}) => (
  <div
    style={{ width }}
    className="flex flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm"
  >
    <p className="p-4 text-ui-xs text-ui-text-secondary">{label}</p>
    {children}
  </div>
);

const STATUS_BAR_ZOOMS = ["50", "75", "100", "150", "200"].map((value) => ({
  value,
  label: `${value}%`,
}));

type StatusBarSync = "done" | "failed" | "busy";

export function StatusBarDemo() {
  const [sync, setSync] = useState<StatusBarSync>("failed");
  const [zoom, setZoom] = useState("100");
  const [done, setDone] = useState(24);
  const retry = () => {
    setSync("busy");
    setTimeout(() => setSync("done"), 1200);
  };
  return (
    <div className="flex flex-wrap gap-6">
      <StatusBarCard label="浏览">
        <StatusBar trailing={<StatusBarItem icon={CloudCheck}>已同步</StatusBarItem>}>
          <StatusBarItem>128 项</StatusBarItem>
          <StatusBarItem>已选 3 项</StatusBarItem>
        </StatusBar>
      </StatusBarCard>
      <StatusBarCard label="写文档，点缩放换一个">
        <StatusBar
          trailing={
            <>
              <StatusBarItem icon={Check}>已保存</StatusBarItem>
              <DropdownMenu side="top" align="end" trigger={<StatusBarItem>{zoom}%</StatusBarItem>}>
                <MenuChoices
                  title="缩放"
                  options={STATUS_BAR_ZOOMS}
                  value={zoom}
                  onValueChange={setZoom}
                />
              </DropdownMenu>
            </>
          }
        >
          <StatusBarItem>1,024 字</StatusBarItem>
        </StatusBar>
      </StatusBarCard>
      <StatusBarCard label="写代码">
        <StatusBar
          trailing={
            <>
              <StatusBarItem icon={Check}>已保存</StatusBarItem>
              <StatusBarItem>UTF-8</StatusBarItem>
              <StatusBarItem>100%</StatusBarItem>
            </>
          }
        >
          <StatusBarItem>第 12 行，第 8 列</StatusBarItem>
          <StatusBarItem>1,024 字</StatusBarItem>
        </StatusBar>
      </StatusBarCard>
      <StatusBarCard label="进行中，点左边的字往前走">
        <StatusBar trailing={<StatusBarProgress label="正在导入" value={(done / 60) * 100} />}>
          <StatusBarItem icon={Download} onClick={() => setDone(done < 60 ? done + 12 : 0)}>
            正在导入 {done} / 60
          </StatusBarItem>
        </StatusBar>
      </StatusBarCard>
      <StatusBarCard label="进行中，算不出进度">
        <StatusBar trailing={<StatusBarProgress label="正在检查更新" value={null} />}>
          <StatusBarItem icon={RefreshCw}>正在检查更新</StatusBarItem>
        </StatusBar>
      </StatusBarCard>
      <StatusBarCard label="出错，点了重试">
        <StatusBar
          trailing={
            sync === "failed" ? (
              <StatusBarItem key="sync" live icon={CloudOff} tone="error" onClick={retry}>
                同步失败，点按重试
              </StatusBarItem>
            ) : (
              <StatusBarItem key="sync" live icon={sync === "busy" ? RefreshCw : CloudCheck}>
                {sync === "busy" ? "正在同步" : "已同步"}
              </StatusBarItem>
            )
          }
        >
          <StatusBarItem>128 项</StatusBarItem>
          {sync === "done" && (
            <StatusBarItem onClick={() => setSync("failed")}>再失败一次</StatusBarItem>
          )}
        </StatusBar>
      </StatusBarCard>
      <StatusBarCard label="放不下时先截左边的" width={280}>
        <StatusBar
          trailing={
            <StatusBarItem icon={CloudAlert} tone="error" onClick={() => {}}>
              空间不够，点按清理
            </StatusBarItem>
          }
        >
          <StatusBarItem>12,800 项</StatusBarItem>
          <StatusBarItem>已选 1,280 项，共 3.2 GB</StatusBarItem>
        </StatusBar>
      </StatusBarCard>
    </div>
  );
}
