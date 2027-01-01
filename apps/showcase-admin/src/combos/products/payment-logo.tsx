import { PaymentLogo } from "../../components/payment-logo";
import { Row } from "../../row";

export function PaymentLogoDemo() {
  return (
    <Row label="放在名称前">
      <span className="flex items-center gap-2 text-ui-md">
        <PaymentLogo method="wechatpay" />
        微信支付
      </span>
      <span className="flex items-center gap-2 text-ui-md">
        <PaymentLogo method="alipay" />
        支付宝
      </span>
    </Row>
  );
}
