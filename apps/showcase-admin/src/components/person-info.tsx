import { Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@ui/admin/avatar";
import { PopoverTitle } from "@ui/admin/popover";

type Props = {
  name: string;
  src?: string;
  /** 例如“产品部 · 设计组” */
  department?: string;
  email?: string;
  phone?: string;
  /** 一到两个 sm 按钮，平分一行，例如“发消息”“查看资料” */
  actions?: ReactNode;
};

/** 人员名片，放进 Popover，姓名就是气泡的标题 */
export function PersonInfo({ name, src, department, email, phone, actions }: Props) {
  const ways = [
    { key: "邮箱", icon: Mail, value: email },
    { key: "电话", icon: Phone, value: phone },
  ].filter(({ value }) => value);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={name} image={src} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col">
          <PopoverTitle>{name}</PopoverTitle>
          {department && <p className="text-ui-sm text-ui-text-secondary">{department}</p>}
        </div>
      </div>
      {ways.length > 0 && (
        <ul className="flex flex-col gap-2">
          {ways.map(({ key, icon: Icon, value }) => (
            <li key={key} className="flex items-center gap-2 text-ui-sm text-ui-text-primary">
              <Icon size={14} className="shrink-0 text-ui-text-secondary" />
              <span className="sr-only">{key}</span>
              <span className="min-w-0 break-words">{value}</span>
            </li>
          ))}
        </ul>
      )}
      {actions && <div className="flex gap-2 *:min-w-0 *:flex-1">{actions}</div>}
    </div>
  );
}
