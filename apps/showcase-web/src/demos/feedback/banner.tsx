import { type ReactNode, useState } from "react";
import { Banner } from "@ui/web/banner";
import { Button } from "@ui/web/button";
import { Link } from "@ui/web/link";
import type { StatusTone } from "@ui/web/status-icon";
import { TextField } from "@ui/web/text-field";
import { White } from "../../row";

const SAMPLES: { tone: StatusTone; title: string; message: string; link: ReactNode }[] = [
  {
    tone: "info",
    title: "正在使用旧版浏览器",
    message: "部分动画和视频可能放不出来，更新浏览器后就能正常查看。",
    link: (
      <Link variant="arrow" href="#banner">
        了解详情
      </Link>
    ),
  },
  {
    tone: "success",
    title: "邮箱已验证",
    message: "现在可以接收产品更新和活动通知了。",
    link: (
      <Link variant="arrow" href="#banner">
        去设置
      </Link>
    ),
  },
  {
    tone: "warning",
    title: "今晚 23:00 到次日 1:00 维护",
    message: "这段时间暂时不能提交表单，已提交的内容不受影响。",
    link: (
      <Link variant="arrow" href="#banner">
        查看安排
      </Link>
    ),
  },
  {
    tone: "error",
    title: "有 2 处需要修改",
    message: "请检查标红的“手机号”和“公司名称”，改好后再提交。",
    link: (
      <Link variant="arrow" href="#banner-phone">
        去修改
      </Link>
    ),
  },
];

export function BannerDemo() {
  const [closed, setClosed] = useState<string[]>([]);
  return (
    <div className="flex flex-col items-start gap-6">
      <div className="w-full *:last:mb-0">
        {SAMPLES.map(({ tone, title, message, link }) => (
          <Banner
            key={tone}
            tone={tone}
            title={title}
            message={message}
            actions={link}
            visible={!closed.includes(tone)}
            onClose={() => setClosed([...closed, tone])}
            className="mb-6"
          />
        ))}
        <Banner
          title="只有标题，没有说明和链接"
          visible={!closed.includes("short")}
          onClose={() => setClosed([...closed, "short"])}
        />
      </div>
      <Button variant="secondary" onClick={() => setClosed([])}>
        把关掉的放回来
      </Button>
      <div className="w-full max-w-120">
        <White>
          <Banner
            tone="error"
            title="还有 1 处没填好"
            message="改好后再点一次提交。"
            className="mb-6"
          />
          <TextField id="banner-phone" label="手机号" type="tel" placeholder="请输入手机号" />
        </White>
      </div>
    </div>
  );
}
