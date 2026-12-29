import { useState } from "react";
import { PricingCard, PricingCards } from "@/components/ui/pricing-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { PERIODS, type Period, pricing } from "../../samples/pricing";

export function PricingCardDemo() {
  const [period, setPeriod] = useState<Period>("year");
  const [busy, setBusy] = useState(false);
  const plans = pricing(period);
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-8">
        <SegmentedControl
          label="付费周期"
          options={PERIODS}
          value={period}
          onValueChange={(next) => setPeriod(next as Period)}
        />
        <PricingCards>
          {plans.map((plan) => (
            <PricingCard key={plan.name} {...plan} />
          ))}
        </PricingCards>
      </div>
      {/* 有长有短时，各部分仍然对齐 */}
      <PricingCards>
        <PricingCard
          name="个人版"
          price="¥0"
          action={{ label: "免费开始", href: "#pricing-card" }}
          features={[{ label: "1 位成员" }, { label: "2 GB 存储空间" }]}
        />
        <PricingCard
          name="小组版"
          description="适合十人以内、偶尔需要一起改文档的小组"
          price="¥18"
          billing="每人每月，按年付费共 ¥216，价格已含税"
          action={{ label: "开始使用", href: "#pricing-card" }}
          features={[
            { label: "最多 10 位成员" },
            { label: "50 GB 存储空间，单个文件最大 500 MB" },
            { label: "成员权限", excluded: true },
          ]}
        />
        <PricingCard
          variant="featured"
          name="团队版"
          description="适合需要分工协作的团队"
          price="¥36"
          billing="每人每月，按年付费共 ¥432"
          action={{
            label: "免费试用 14 天",
            loading: busy,
            onClick: () => {
              setBusy(true);
              setTimeout(() => setBusy(false), 2000);
            },
          }}
          features={[{ label: "最多 50 位成员" }, { label: "成员权限" }]}
        />
        <PricingCard
          variant="custom"
          name="企业版"
          price="联系我们"
          billing="按人数和部署方式报价"
          action={{ label: "预约沟通", href: "#pricing-card" }}
          features={[{ label: "不限成员数" }, { label: "成员权限" }, { label: "单点登录" }]}
        />
      </PricingCards>
      {/* 位数多的价格不断开，按钮的字长时换行 */}
      <PricingCards>
        {["US$99", "US$1,299", "¥128,000", "¥1,280,000"].map((price, index) => (
          <PricingCard
            key={price}
            name={`Plan ${index + 1}`}
            price={price}
            billing="Per year, billed annually"
            action={{
              label: index === 1 ? "Start your 14-day free trial" : "Get started",
              href: "#pricing-card",
            }}
            features={[{ label: "Unlimited members" }]}
          />
        ))}
      </PricingCards>
    </div>
  );
}
