"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@ui/web/button";
import { Card } from "@ui/web/card";
import { Countdown } from "@ui/web/countdown";
import { FeatureIcon } from "@ui/web/feature-icon";
import { BottomBar, H5Page } from "./h5-page";

export type EventProps = {
  /** 哪天，例如“1 月 2 日，周六下午” */
  date: string;
  /** 太长时用 <br /> 断成两行 */
  title: ReactNode;
  description: string;
  /** 什么时候截止报名，带时区，例如 "2027-01-01T00:00:00+08:00" */
  deadline: string;
  /** 服务器现在的时间，在服务端取好传下来 */
  now: string;
  /** 一组一张卡片，例如到场有什么、时间和地点 */
  groups: readonly {
    title: string;
    items: readonly { icon: ReactNode; title: string; note: string }[];
  }[];
  rules: readonly string[];
  /** 还剩几个名额 */
  seats: number;
  signUpHref: string;
};

/**
 * H5 · 活动页：先说清是什么、什么时候截止，再列到场有什么、时间地点和规则，按钮一直在底部。
 * 截止了、名额没了，按钮换成原因
 */
export function Event({
  date,
  title,
  description,
  deadline,
  now,
  groups,
  rules,
  seats,
  signUpHref,
}: EventProps) {
  const [closed, setClosed] = useState(() => new Date(now) >= new Date(deadline));
  return (
    <H5Page>
      <div className="flex flex-col items-center gap-6 ground-ui-brand bg-ui-brand-solid px-6 pt-12 pb-16 text-center text-ui-brand-on-solid">
        <div className="flex w-full flex-col gap-3 wrap-anywhere">
          <p className="text-ui-lg font-ui-medium">{date}</p>
          <h1 className="text-ui-5xl leading-ui-tight font-ui-bold">{title}</h1>
          <p className="text-ui-lg">{description}</p>
        </div>
        {/* 读屏由倒计时一起念 */}
        {!closed && (
          <p aria-hidden className="text-ui-md">
            离报名截止还有
          </p>
        )}
        <Countdown
          label="离报名截止还有"
          to={deadline}
          now={now}
          ended="报名已经截止"
          onEnd={() => setClosed(true)}
        />
      </div>
      <div className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        {groups.map((group) => (
          <Group key={group.title} title={group.title}>
            <ul className="flex flex-col gap-5">
              {group.items.map((item) => (
                <li key={item.title} className="flex items-center gap-3">
                  <FeatureIcon size="sm" icon={item.icon} />
                  <div className="flex min-w-0 flex-col wrap-anywhere">
                    <p className="text-ui-lg font-ui-semibold">{item.title}</p>
                    <p className="text-ui-md text-ui-text-secondary">{item.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Group>
        ))}
        <Group title="活动规则">
          <ol className="flex flex-col gap-5 text-ui-md text-ui-text-secondary">
            {rules.map((rule, index) => (
              <li key={rule} className="flex gap-2">
                <span className="min-w-4 shrink-0">{index + 1}.</span>
                <span className="min-w-0 wrap-anywhere">{rule}</span>
              </li>
            ))}
          </ol>
        </Group>
      </div>
      <BottomBar>
        {closed || seats <= 0 ? (
          <Button disabled className="flex-1">
            {closed ? "报名已截止" : "名额已满"}
          </Button>
        ) : (
          <>
            <p className="flex shrink-0 flex-col text-ui-xs text-ui-text-secondary">
              还剩
              <span className="text-ui-md font-ui-semibold text-ui-text-primary">
                {seats} 个名额
              </span>
            </p>
            <Button href={signUpHref} className="flex-1">
              立即报名
            </Button>
          </>
        )}
      </BottomBar>
    </H5Page>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card as="section" classNames={{ content: "gap-5" }}>
    <h2 className="text-ui-xl font-ui-bold">{title}</h2>
    {children}
  </Card>
);
