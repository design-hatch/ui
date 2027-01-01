import { useState } from "react";
import { QrCode, type QrCodeProps } from "../../components/qr-code";
import { QrPlaceholder } from "../../samples/qr-placeholder";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function QrCodeDemo() {
  return (
    <div className="flex flex-wrap gap-8">
      <QrCode label="下载应用的二维码" image={<QrPlaceholder />} description="用手机扫码下载" />
      <Expiring label="登录用的二维码" />
      <Expiring label="关注账号的二维码" fails />
      <QrCode label="加入团队的二维码" state="loading" />
      <QrCode label="报名用的二维码" state="expired" description="活动已经结束，不能再报名" />
    </div>
  );
}

/** 点“刷新”后过一秒半换成新的，或者第一次没取到 */
function Expiring({ label, fails = false }: { label: string; fails?: boolean }) {
  const [state, setState] = useState<QrCodeProps["state"]>("expired");
  const [tries, setTries] = useState(0);
  return (
    <QrCode
      label={label}
      state={state}
      image={<QrPlaceholder />}
      description={state === "expired" ? "超过 5 分钟没有扫码" : "用手机扫码登录"}
      onRefresh={async () => {
        await wait(1500);
        setTries(tries + 1);
        if (fails && tries === 0) return false;
        setState("ready");
      }}
    />
  );
}
