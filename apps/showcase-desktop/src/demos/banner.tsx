import { useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import type { StatusTone } from "@/components/ui/status-icon";
import { Row } from "../row";

const BANNERS: { tone: StatusTone; title: string; description: string; action: string }[] = [
  {
    tone: "info",
    title: "新版本已准备好",
    description: "重启后生效，大约需要 1 分钟。",
    action: "立即重启",
  },
  {
    tone: "success",
    title: "导入完成",
    description: "60 项已添加到“项目资料”。",
    action: "查看",
  },
  {
    tone: "warning",
    title: "当前离线",
    description: "改动会先存在本机，联网后自动同步。",
    action: "重新连接",
  },
  {
    tone: "error",
    title: "同步失败",
    description: "有 3 项没有同步，请检查网络。",
    action: "重试",
  },
];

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
            action={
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
        {BANNERS.map(({ tone, title, action }) => (
          <Banner
            key={tone}
            tone={tone}
            title={title}
            action={<BannerAction>{action}</BannerAction>}
            onClose={() => {}}
            className="w-120"
          />
        ))}
      </Row>
      <Row label="带说明">
        {BANNERS.map(({ tone, title, description, action }) => (
          <Banner
            key={tone}
            tone={tone}
            title={title}
            description={description}
            action={<BannerAction>{action}</BannerAction>}
            onClose={() => {}}
            className="w-120"
          />
        ))}
      </Row>
      <Row label="很窄">
        <Banner
          tone="warning"
          title="当前离线，正在用上一次同步下来的内容"
          description="改动会先存在本机，联网后自动同步。"
          action={<BannerAction>重新连接</BannerAction>}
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
