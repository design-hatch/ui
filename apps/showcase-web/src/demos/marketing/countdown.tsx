import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Countdown, type CountdownProps } from "@/components/ui/countdown";

const deadline = { to: "2027-01-01T00:00:00+08:00", ended: "活动已于 12月31日结束" };
const PLACES = ["page", "brand"] as const;

export function CountdownDemo() {
  const [to, setTo] = useState<number>();
  return (
    <div className="flex flex-col gap-6">
      {PLACES.map((on) => (
        <Place key={on} on={on}>
          {/* 从设计稿画的数字开始，由 now 决定，和访客的钟无关 */}
          <Countdown on={on} {...deadline} now="2026-12-24T05:17:51+08:00" />
          <Countdown on={on} {...deadline} now="2027-01-01T08:00:00+08:00" />
        </Place>
      ))}
      <div className="flex flex-col items-start gap-4">
        <p className="text-ui-md text-ui-text-secondary">超过 99 天，和倒数到 0：</p>
        <Countdown to="2027-12-24T00:00:00+08:00" now="2026-12-24T05:17:51+08:00" ended="已结束" />
        {to !== undefined && (
          <Countdown
            to={to}
            label="离报名截止还有"
            ended="报名已经截止，可以看看下一场活动"
            onEnd={() => console.info("到点了")}
          />
        )}
        <Button variant="elevated" onClick={() => setTo(Date.now() + 5000)}>
          倒数 5 秒
        </Button>
      </div>
    </div>
  );
}

const Place = ({
  on,
  children,
}: Required<Pick<CountdownProps, "on">> & { children: ReactNode }) => (
  <div
    className={`flex flex-col gap-8 ui-tablet:flex-row ui-tablet:items-start ${
      on === "brand" ? "rounded-ui-2xl bg-ui-brand-solid p-5" : ""
    }`}
  >
    {children}
  </div>
);
