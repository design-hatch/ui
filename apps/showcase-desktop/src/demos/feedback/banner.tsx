import { useState } from "react";
import { Banner, type BannerProps } from "@ui/desktop/banner";
import { Button } from "@ui/desktop/button";
import { Row } from "../../row";

const BANNERS = [
  {
    tone: "info",
    onClose: () => {},
    title: "新版本已准备好",
    message: "重启后生效，大约需要 1 分钟。",
    actions: "立即重启",
  },
  {
    tone: "success",
    onClose: () => {},
    title: "导入完成",
    message: "60 项已添加到“项目资料”。",
    actions: "查看",
  },
  {
    tone: "warning",
    title: "当前离线",
    message: "改动会先存在本机，联网后自动同步。",
    actions: "重新连接",
  },
  {
    tone: "error",
    title: "同步失败",
    message: "有 3 项没有同步，请检查网络。",
    actions: "重试",
  },
] satisfies BannerProps[];

const BannerAction = ({ children }: { children: string }) => (
  <Button variant="ghost" size="sm">
    {children}
  </Button>
);

/** 点“重新连接”等一会儿，连上以后换成能关的 */
function BannerTry() {
  const [state, setState] = useState<"offline" | "connecting" | "online" | "closed">("offline");
  const connect = () => {
    setState("connecting");
    setTimeout(() => setState("online"), 1500);
  };
  return (
    <div className="flex w-full flex-col gap-2">
      {state === "online" ? (
        <Banner tone="success" title="已经连上了" onClose={() => setState("closed")} />
      ) : (
        state !== "closed" && (
          <Banner
            tone="warning"
            title={state === "connecting" ? "连接断开，正在重新连接…" : "当前离线"}
            actions={
              state === "offline" && (
                <Button variant="ghost" size="sm" onClick={connect}>
                  重新连接
                </Button>
              )
            }
          />
        )
      )}
      <Button variant="secondary" className="self-start" onClick={() => setState("offline")}>
        再来一遍
      </Button>
    </div>
  );
}

export function BannerDemo() {
  return (
    <>
      <Row label="单行">
        {BANNERS.map(({ message: _, actions, ...rest }) => (
          <Banner
            key={rest.tone}
            {...rest}
            actions={<BannerAction>{actions}</BannerAction>}
            className="w-120"
          />
        ))}
      </Row>
      <Row label="带说明">
        {BANNERS.map(({ actions, ...rest }) => (
          <Banner
            key={rest.tone}
            {...rest}
            actions={<BannerAction>{actions}</BannerAction>}
            className="w-120"
          />
        ))}
      </Row>
      <Row label="很窄">
        <Banner
          tone="info"
          title="新版本已准备好，重启以后就能用上"
          message="重启后生效，大约需要 1 分钟，没写完的会先存好。"
          actions={<BannerAction>立即重启</BannerAction>}
          onClose={() => {}}
          className="w-70"
        />
        <Banner tone="info" title="只有一句话" className="w-70" />
      </Row>
      <Row label="走一遍">
        <BannerTry />
      </Row>
    </>
  );
}
