import { Building2, ChartLine, Headset, MessagesSquare, User, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/web/button";
import { ChoiceCard, ChoiceCards } from "@ui/web/choice-card";
import { FeatureIcon } from "@ui/web/feature-icon";
import { PaymentLogo } from "../../components/payment-logo";
import { submitted } from "../../surfaces";

const ROLES = [
  <ChoiceCard
    key="self"
    value="self"
    leading={<FeatureIcon icon={<User />} size="sm" />}
    title="自己使用"
    description="只有一个人，随时可以升级"
  />,
  <ChoiceCard
    key="team"
    value="team"
    leading={<FeatureIcon icon={<Users />} size="sm" />}
    title="团队使用"
    description="多人协作，统一管理成员和权限"
  />,
  <ChoiceCard
    key="company"
    value="company"
    leading={<FeatureIcon icon={<Building2 />} size="sm" />}
    title="公司使用"
    description="暂时不能选，需要先联系我们开通"
    disabled
  />,
];

const GOALS = [
  { value: "chat", title: "团队沟通", description: "消息和会议放在一起", icon: <MessagesSquare /> },
  { value: "data", title: "看数据", description: "每周自动生成报表", icon: <ChartLine /> },
  { value: "service", title: "服务客户", description: "记录每一次来访", icon: <Headset /> },
];

export function ChoiceCardDemo() {
  const [goals, setGoals] = useState<string[]>([]);
  const [result, setResult] = useState("");
  return (
    <div className="flex flex-col gap-10">
      <ChoiceCards label="准备怎么用，选一个" defaultValue="team" columns={3}>
        {ROLES}
      </ChoiceCards>
      <ChoiceCards
        multiple
        label="想用来做什么，可以选几个"
        description="选好以后，错误就换回说明"
        value={goals}
        onValueChange={setGoals}
        error={goals.length === 0 && "请至少选一项"}
        required
        columns={3}
      >
        {GOALS.map(({ icon, ...goal }) => (
          <ChoiceCard key={goal.value} {...goal} leading={<FeatureIcon icon={icon} size="sm" />} />
        ))}
      </ChoiceCards>
      <div className="grid grid-cols-1 items-start gap-8 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
        <form
          className="flex flex-col items-start gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setResult(submitted(event.currentTarget));
          }}
          onReset={() => setResult("")}
        >
          <ChoiceCards label="支付方式" name="payment" required>
            <ChoiceCard
              value="wechatpay"
              leading={<PaymentLogo method="wechatpay" />}
              title="微信支付"
              description="用微信扫码付款"
            />
            <ChoiceCard
              value="alipay"
              leading={<PaymentLogo method="alipay" />}
              title="支付宝"
              description="用支付宝扫码付款"
            />
          </ChoiceCards>
          <ChoiceCards multiple label="另外需要" name="extra" defaultValue={["invoice"]}>
            <ChoiceCard value="invoice" title="开发票" />
            <ChoiceCard value="gift" title="礼品包装" />
          </ChoiceCards>
          <div className="flex gap-3">
            <Button type="submit">提交</Button>
            <Button type="reset" variant="secondary">
              重置
            </Button>
          </div>
          <output className="text-ui-sm whitespace-pre-line text-ui-text-secondary">
            {result}
          </output>
        </form>
        <ChoiceCards label="整组不能选" defaultValue="team" disabled>
          {ROLES}
        </ChoiceCards>
        <ChoiceCards label="没有图标，文字很长">
          <ChoiceCard
            value="standard"
            title="标准服务，工作日白天有人回复，适合刚开始使用的小团队"
            description="提交问题以后一个工作日内回复，可以查看帮助中心的全部文章，也可以参加每月一次的线上答疑"
          />
          <ChoiceCard value="priority" title="优先服务" description="一小时内回复" />
        </ChoiceCards>
      </div>
    </div>
  );
}
