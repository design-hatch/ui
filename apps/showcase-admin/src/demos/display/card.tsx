import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { DropdownMenu, MenuItem } from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import { Tag } from "@ui/admin/tag";
import { toast } from "@ui/admin/toast";
import { Row } from "../../row";

const text = "text-ui-md text-ui-text-secondary";

export const CardDemo = () => (
  <>
    <Panels />
    <Targets />
  </>
);

function Panels() {
  const [remind, setRemind] = useState(true);
  return (
    <div className="flex flex-wrap items-start gap-4">
      <Card className="w-90">
        <p className={text}>只有内容，四边都留 20。</p>
      </Card>
      <Card
        title="卡片标题"
        className="w-90"
        actions={
          <DropdownMenu align="end" trigger={<IconButton icon={Ellipsis} label="更多" size="sm" />}>
            <MenuItem>刷新</MenuItem>
            <MenuItem>导出</MenuItem>
          </DropdownMenu>
        }
      >
        <p className={text}>标题和操作在同一行。</p>
      </Card>
      <Card
        title="最近更新"
        description="近 7 天"
        className="w-90"
        actions={
          <Button variant="ghost" size="sm">
            查看全部
          </Button>
        }
      >
        <p className={text}>标题后面可以写一句补充说明。</p>
      </Card>
      <Card
        title="提醒方式"
        className="w-90"
        footer={
          <>
            <Button variant="outline" onClick={() => setRemind(true)}>
              取消
            </Button>
            <Button onClick={() => toast.success("已保存")}>保存</Button>
          </>
        }
      >
        <Checkbox checked={remind} onCheckedChange={setRemind}>
          每天 9:00 发到邮箱
        </Checkbox>
      </Card>
    </div>
  );
}

const PLANS = [
  { id: "month", title: "按月", note: "随时能停" },
  { id: "year", title: "按年", note: "省两个月" },
  { id: "custom", title: "定制", note: "先联系销售", disabled: true },
];

/** 整张能点。里面的按钮各点各的 */
function Targets() {
  const [chosen, setChosen] = useState("month");
  return (
    <>
      <Row label="点整张卡片选中">
        {PLANS.map(({ id, title, note, disabled }) => (
          <Card
            key={id}
            title={title}
            selected={id === chosen}
            disabled={disabled}
            onClick={() => setChosen(id)}
            className="w-50"
          >
            <p className={text}>{note}</p>
          </Card>
        ))}
      </Row>
      <Row label="上边铺满，操作停上去才出现">
        <Card
          href="/component/card"
          header={<div className="h-34 bg-linear-to-bl from-ui-brand-border to-ui-border-subtle" />}
          actions={<IconButton icon={Ellipsis} label="更多" variant="outline" size="sm" />}
          actionsOnHover
          className="w-75"
          classNames={{ content: "gap-1 p-4" }}
        >
          <span className="text-ui-md font-ui-semibold text-ui-text-primary">季度经营报表</span>
          <span className="text-ui-sm text-ui-text-secondary">四个季度的收入、成本和利润。</span>
        </Card>
        <Card
          title="名称和底栏"
          onClick={() => toast.success("打开了这一张")}
          footer={
            <Button variant="outline" size="sm" onClick={() => toast.success("点的是按钮")}>
              续费
            </Button>
          }
          className="w-75"
        >
          <p className={text}>点底栏的按钮，不算点整张。</p>
        </Card>
      </Row>
      <Row label="拖动中、留在原位的占位">
        {[{ dragging: true }, { placeholder: true }].map((state) => (
          <Card
            key={Object.keys(state)[0]}
            {...state}
            title="整理用户反馈"
            badge={
              <Tag size="sm" tone="success">
                启用
              </Tag>
            }
            className="w-66"
          >
            <p className={text}>只管样子，怎么拖由页面接。</p>
          </Card>
        ))}
      </Row>
    </>
  );
}
