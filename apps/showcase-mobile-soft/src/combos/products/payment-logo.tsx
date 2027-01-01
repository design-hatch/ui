import { useState } from "react";
import { ListGroup } from "@ui/mobile-soft/list";
import { PaymentLogo, type PaymentMethod } from "../../components/payment-logo";
import { MediaItem } from "../../components/media-item";
import { Section } from "../../section";

/** 名称照官方的写法 */
const METHODS: [PaymentMethod, string][] = [
  ["wechatpay", "微信支付"],
  ["alipay", "支付宝"],
];

export function PaymentLogoDemo() {
  const [chosen, setChosen] = useState<PaymentMethod>("wechatpay");
  return (
    <Section title="支付方式标志">
      <ListGroup title="支付方式" divider={68}>
        {METHODS.map(([method, name]) => (
          <MediaItem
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
