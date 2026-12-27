import type { ReactElement } from "react";
import { Image, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { ALIPAY_LOGO } from "@/components/ui/parts/payment-logo-images";

export type PaymentMethod = "wechatpay" | "alipay";

/**
 * 照 workspace 的 foundations/logos/，不改颜色、比例和造型，换品牌色和深色下也一样，所以颜色写死。
 * 微信支付实际高 24.7：Svg 会把宽高的小数去掉，写 24.7 整个标志会缩小一圈，所以写 25，标志在里面居中
 */
const LOGOS: Record<PaymentMethod, ReactElement> = {
  wechatpay: (
    <Svg width={28} height={25} viewBox="0 0 86.312 76.153">
      <Path
        fill="#09BB07"
        d="M31.391 48.171C31.001 48.368 30.562 48.481 30.096 48.481C29.018 48.481 28.079 47.887 27.587 47.009L27.399 46.596L19.542 29.356C19.457 29.168 19.404 28.957 19.404 28.75C19.404 27.956 20.048 27.312 20.843 27.312C21.166 27.312 21.463 27.418 21.704 27.597L30.974 34.198C31.652 34.641 32.461 34.901 33.331 34.901C33.851 34.901 34.346 34.804 34.807 34.636L78.408 15.231C70.593 6.02 57.722 0 43.156 0C19.321 0 0 16.101 0 35.964C0 46.801 5.813 56.556 14.911 63.148C15.642 63.67 16.119 64.525 16.119 65.491C16.119 65.811 16.051 66.104 15.968 66.408C15.241 69.119 14.078 73.46 14.023 73.663C13.933 74.003 13.791 74.358 13.791 74.715C13.791 75.509 14.435 76.153 15.23 76.153C15.543 76.153 15.797 76.037 16.061 75.885L25.509 70.431C26.219 70.02 26.972 69.766 27.8 69.766C28.242 69.766 28.668 69.834 29.069 69.957C33.477 71.225 38.232 71.929 43.156 71.929C66.99 71.929 86.312 55.827 86.312 35.964C86.312 29.948 84.53 24.282 81.396 19.299L31.706 47.989L31.391 48.171Z"
      />
    </Svg>
  ),
  alipay: <Image source={ALIPAY_LOGO} fadeDuration={0} style={{ width: 28, height: 24 }} />,
};

/**
 * 支付方式标志 PaymentLogo：放在支付方式的名称前面，传给列表项的 leading，分割线用 inset-avatar。
 * 名称照官方的写法：微信支付、支付宝。只放项目已经接通的几种。
 * 没有银联、云闪付和 Apple Pay：它们的素材不许随源码分发，接通以后由项目取得官方文件，按宽 40 以内传给 leading
 */
export function PaymentLogo({ method }: { method: PaymentMethod }) {
  return (
    <View
      // 旁边写着名称，标志只是装饰，读屏跳过
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      // 各家的宽高不一样，格子一样大，后面的名称才对得齐
      className="h-7 w-10 items-center justify-center"
    >
      {LOGOS[method]}
    </View>
  );
}
