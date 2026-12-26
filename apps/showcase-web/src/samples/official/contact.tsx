import { Mail, MapPin, Phone } from "lucide-react";
import { Link } from "@/components/ui/link";
import type { SelectOption } from "@/components/ui/select-field";
import type { ContactWay } from "../../layouts/contact";

// 联系页的内容，照抄设计稿 web-layouts.pen
export const WAYS: ContactWay[] = [
  {
    icon: <Mail />,
    title: "写邮件",
    detail: (
      <Link variant="muted" href="mailto:hello@example.com">
        hello@example.com
      </Link>
    ),
  },
  {
    icon: <Phone />,
    title: "打电话",
    detail: (
      <>
        <Link variant="muted" href="tel:400-000-0000">
          400-000-0000
        </Link>
        ，工作日 9 点到 21 点
      </>
    ),
  },
  { icon: <MapPin />, title: "来坐坐", detail: "示例市示例路 1 号 8 层" },
];

export const REPLY_TIME = "一个工作日内";

export const TEAM_SIZES: SelectOption<string>[] = [
  { value: "1-9", label: "1 到 9 人" },
  { value: "10-50", label: "10 到 50 人" },
  { value: "51-200", label: "51 到 200 人" },
  { value: "200+", label: "200 人以上" },
];

/** 假装发出去。姓名写“失败”时返回原因，写“断网”时抛出错误，用来看这两种样子 */
export async function sendContact({ name }: { name: string }) {
  await new Promise((done) => setTimeout(done, 800));
  if (name === "断网") throw new Error("示例：断网");
  if (name === "失败") return "现在收信的人太多，请过几分钟再发";
}
