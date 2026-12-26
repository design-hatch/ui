import { useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { White } from "../row";

export function BannerDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-col items-start gap-6">
      <div key={round} className="w-full *:last:mb-0">
        <Banner
          title="正在使用旧版浏览器"
          description="部分动画和视频可能放不出来，更新浏览器后就能正常查看。"
          link={{ label: "了解详情", href: "#banner" }}
          className="mb-6"
        />
        <Banner
          tone="success"
          title="邮箱已验证"
          description="现在可以接收产品更新和活动通知了。"
          link={{ label: "去设置", href: "#banner" }}
          className="mb-6"
        />
        <Banner
          tone="warning"
          title="今晚 23:00 到次日 1:00 维护"
          description="这段时间暂时不能提交表单，已提交的内容不受影响。"
          link={{ label: "查看安排", href: "#banner" }}
          className="mb-6"
        />
        <Banner
          tone="error"
          title="有 2 处需要修改"
          description="请检查标红的“手机号”和“公司名称”，改好后再提交。"
          link={{ label: "去修改", href: "#banner-phone" }}
          className="mb-6"
        />
        <Banner title="只有标题，没有说明和链接" />
      </div>
      <Button variant="elevated" onClick={() => setRound(round + 1)}>
        把关掉的放回来
      </Button>
      <div className="w-full max-w-120">
        <White>
          <Banner
            tone="error"
            title="还有 1 处没填好"
            description="改好后再点一次提交。"
            permanent
            className="mb-6"
          />
          {/* 文本框写好以后换成 TextField */}
          <label className="flex flex-col gap-1.5 text-ui-md font-medium text-ui-text-primary">
            手机号
            <input
              id="banner-phone"
              type="tel"
              placeholder="请输入手机号"
              className="min-h-12 rounded-ui-xl bg-ui-bg-sunken px-4 text-ui-lg font-normal outline-ui-border-focus placeholder:text-ui-text-secondary focus:outline-2"
            />
          </label>
        </White>
      </div>
    </div>
  );
}
