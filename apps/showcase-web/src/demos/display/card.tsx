import { Bookmark, Users } from "lucide-react";
import { useState } from "react";
import { ActionTarget, stretched } from "@ui/web/action-target";
import { Avatar } from "@ui/web/avatar";
import { Button } from "@ui/web/button";
import { Card } from "@ui/web/card";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton } from "@ui/web/icon-button";
import { cx } from "@ui/web/lib";
import { CardMore } from "@ui/web/link";
import { Tag } from "@ui/web/tag";
import { TextField } from "@ui/web/text-field";
import laptopCharts from "../../assets/photos/laptop-charts.jpg";
import teamMeeting from "../../assets/photos/team-meeting.jpg";

const grid = "grid items-start gap-4 ui-tablet:grid-cols-2 ui-tablet:gap-6 ui-desktop:grid-cols-3";
const title = "text-ui-2xl leading-ui-snug font-ui-bold";
const target = cx(stretched, "after:rounded-ui-3xl");

export function CardDemo() {
  const [plan, setPlan] = useState("团队版");
  return (
    <div className="flex flex-col gap-4 ui-tablet:gap-6">
      <div className={grid}>
        <Card
          as="article"
          header={<img src={laptopCharts} alt="" className="h-52 w-full object-cover" />}
          footer={
            <>
              <Avatar name="周宁" size="sm" />
              <span className="text-ui-sm text-ui-text-secondary">周宁 · 12月18日</span>
            </>
          }
          actions={<IconButton icon={<Bookmark />} label="收藏" size="sm" tooltip={false} />}
        >
          <div className="flex">
            <Tag tone="brand">产品动态</Tag>
          </div>
          <h3 className={title}>
            <ActionTarget href="#card" className={target}>
              整张是一个链接，右下角的收藏单独点
            </ActionTarget>
          </h3>
          <p className="text-ui-md text-ui-text-secondary">图、标签、标题和署名都由页面自己放。</p>
        </Card>
        <Card classNames={{ content: "gap-5 p-8" }}>
          <FeatureIcon icon={<Users />} />
          <h3 className={title}>
            <ActionTarget href="#card" className={target}>
              换了留白和间隔
            </ActionTarget>
          </h3>
          <p className="text-ui-lg text-ui-text-secondary">悬停时影子加深，箭头往右动。</p>
          <CardMore>了解更多</CardMore>
        </Card>
        <Card>
          <h3 className={title}>里面放控件</h3>
          <TextField label="邮箱" placeholder="输入框换成灰底" />
          <div className="flex gap-3">
            <Button size="md">主要</Button>
            <Button size="md" variant="secondary">
              次要
            </Button>
          </div>
        </Card>
      </div>
      <div className="grid gap-4 ui-tablet:grid-cols-2 ui-tablet:gap-6">
        {["个人版", "团队版"].map((name) => (
          <Card key={name} selected={plan === name}>
            <h3 className={title}>
              <ActionTarget
                onClick={() => setPlan(name)}
                pressed={plan === name}
                className={target}
              >
                {name}
              </ActionTarget>
            </h3>
            <p className="text-ui-md text-ui-text-secondary">点一下选中，描一圈边</p>
          </Card>
        ))}
      </div>
      <Card
        as="article"
        header={<img src={teamMeeting} alt="" className="size-full object-cover" />}
        className="ui-tablet:flex-row"
        classNames={{
          header: "h-52 ui-tablet:mr-0 ui-tablet:mb-2 ui-tablet:h-80 ui-tablet:w-1/2",
          content: "ui-tablet:justify-center ui-tablet:px-12 ui-tablet:pt-6",
        }}
      >
        <h3 className={title}>左图右文</h3>
        <p className="text-ui-lg text-ui-text-secondary">平板起换成横着排，手机上图在上面。</p>
      </Card>
    </div>
  );
}
