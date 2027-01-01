import { ArrowRight, Play } from "lucide-react";
import { useState } from "react";
import { Button, type ButtonVariant } from "@ui/web/button";
import { Row } from "../../row";

const VARIANTS: { variant: ButtonVariant; label: string; text: string }[] = [
  { variant: "primary", label: "主要", text: "免费开始" },
  { variant: "secondary", label: "次要", text: "联系我们" },
  { variant: "ghost", label: "文字", text: "登录" },
  { variant: "danger", label: "危险", text: "注销账号" },
];

export function ButtonDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      {VARIANTS.map(({ variant, label, text }) => (
        <Row key={variant} label={label}>
          <Button variant={variant} size="xl">
            {text}
          </Button>
          <Button variant={variant}>{text}</Button>
          <Button variant={variant} size="md">
            {text}
          </Button>
          <Button variant={variant} loading>
            {text}
          </Button>
          <Button variant={variant} disabled>
            {text}
          </Button>
        </Row>
      ))}
      <Row label="白色面板上">
        <div className="ground-ui-surface flex flex-wrap items-center gap-3 rounded-ui-3xl bg-ui-bg-surface p-8 shadow-ui-sm">
          <Button>免费开始</Button>
          <Button variant="secondary">联系我们</Button>
          <Button variant="secondary" loading>
            联系我们
          </Button>
          <Button variant="ghost">登录</Button>
        </div>
      </Row>
      <Row label="品牌色上">
        <div className="ground-ui-brand flex flex-wrap items-center gap-3 rounded-ui-3xl bg-ui-brand-solid p-8">
          <Button size="xl">免费开始</Button>
          <Button>免费开始</Button>
          <Button size="md">免费开始</Button>
          <Button disabled>免费开始</Button>
        </div>
      </Row>
      <Row label="带图标">
        <Button variant="secondary" size="xl" icon={<Play />}>
          看 2 分钟介绍
        </Button>
        <Button trailingIcon={<ArrowRight />}>下一步</Button>
      </Row>
      <Row label="链接">
        <Button href="/layouts">看样板页面</Button>
        <Button href="https://example.com" external variant="secondary">
          外站，在新窗口打开
        </Button>
      </Row>
      <Row label="点了以后">
        <Button
          loading={loading}
          onClick={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1500);
          }}
        >
          提交
        </Button>
      </Row>
    </div>
  );
}
