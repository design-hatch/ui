import { PaymentLogo } from "../../components/payment-logo";
import { Row } from "../../row";

export function PaymentLogoDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Row label="旁边有名称">
        <span className="flex items-center gap-3 text-ui-lg">
          <PaymentLogo method="wechatpay" />
          微信支付
        </span>
        <span className="ml-6 flex items-center gap-3 text-ui-lg">
          <PaymentLogo method="alipay" />
          支付宝
        </span>
      </Row>
      <Row label="只有标志">
        <PaymentLogo method="wechatpay" alone />
        <PaymentLogo method="alipay" alone />
      </Row>
    </div>
  );
}
