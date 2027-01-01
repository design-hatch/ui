import { useRef, useState } from "react";
import { Banner } from "@ui/admin/banner";
import { Button } from "@ui/admin/button";
import { cx, focusOuter } from "@ui/admin/lib";
import { Link } from "@ui/admin/link";
import { TextField } from "@ui/admin/text-field";
import { Row } from "../../row";

const BANNERS = [
  {
    tone: "info",
    title: "今晚 23:00 起维护 1 小时",
    description: "期间可以查看，不能修改。",
    label: "详情",
  },
  {
    tone: "success",
    title: "资料已通过审核",
    description: "现在可以发布内容了。",
    label: "去发布",
  },
  {
    tone: "warning",
    title: "套餐将在 7 天后到期",
    description: "到期后只能查看，不能新建。",
    label: "续费",
  },
  {
    tone: "error",
    title: "同步已中断",
    description: "重新授权后会自动继续。",
    label: "重新授权",
  },
] as const;

export function BannerDemo() {
  const [closed, setClosed] = useState<readonly string[]>([]);
  const name = useRef<HTMLInputElement>(null);
  const show = (detailed: boolean) =>
    BANNERS.filter(({ title }) => !closed.includes(title)).map(
      ({ tone, title, description, label }) => (
        <Banner
          key={title}
          tone={tone}
          title={title}
          description={detailed ? description : undefined}
          actions={<Link onClick={() => {}}>{label}</Link>}
          onClose={() => setClosed([...closed, title])}
          className="w-full max-w-93.5"
        />
      ),
    );
  return (
    <>
      <Row label="单行">{show(false)}</Row>
      <Row label="带说明">{show(true)}</Row>
      <Row label="不能关">
        <Banner
          tone="error"
          title="同步已中断"
          actions={<Link href="/component/banner">重新授权</Link>}
          className="w-full"
        />
      </Row>
      <Row label="标题里有按钮，点了去改">
        <Banner
          tone="error"
          title={
            <>
              还有 1 处需要修改：
              <button
                type="button"
                onClick={() => name.current?.focus()}
                className={cx("rounded-ui-xs underline-offset-4 hover:underline", focusOuter)}
              >
                名称
              </button>
            </>
          }
          className="w-full"
        />
        <TextField ref={name} aria-label="名称" placeholder="例如：季度经营报表" error />
      </Row>
      {closed.length > 0 && (
        <Row label="关掉以后">
          <Button variant="outline" onClick={() => setClosed([])}>
            再显示
          </Button>
        </Row>
      )}
    </>
  );
}
