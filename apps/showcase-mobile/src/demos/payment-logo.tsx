import { useState } from "react";
import { ListGroup, ListItem } from "@/components/ui/list";
import { PaymentLogo, type PaymentMethod } from "@/components/ui/payment-logo";
import { Section } from "../section";

/** 名称照官方的写法 */
const METHODS: [PaymentMethod, string][] = [
  ["wechatpay", "微信支付"],
  ["alipay", "支付宝"],
  ["unionpay", "银联"],
  ["yunshanfu", "云闪付"],
];

export function PaymentLogoDemo() {
  const [chosen, setChosen] = useState<PaymentMethod>("wechatpay");
  return (
    <Section title="支付方式标志">
      <ListGroup title="支付方式" divider="inset-avatar">
        {METHODS.map(([method, name]) => (
          <ListItem
            key={method}
            leading={<PaymentLogo method={method} />}
            title={name}
            selected={method === chosen}
            trailing={method === chosen ? undefined : null}
            onPress={() => setChosen(method)}
          />
        ))}
      </ListGroup>
    </Section>
  );
}
