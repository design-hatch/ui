/**
 * “组合”入口里的成品：用组件库的控件和容器拼的，不在组件库里，源码在 src/components/，项目可以照着拼。
 * 键是 components/ 里的文件名，示例在 combos/products/ 里同名的文件。分组名不和组件的分类重名
 */
export const PRODUCTS = {
  标志: {
    "brand-logo": "品牌标志 BrandLogo",
    "payment-logo": "支付方式标志 PaymentLogo",
    "logo-wall": "合作标志墙 LogoWall",
  },
  内容和介绍: {
    "content-card": "内容卡片 ContentCard",
    "prev-next": "上下篇 PrevNext",
    "feature-card": "功能卡片 FeatureCard",
    "testimonial": "客户评价 Testimonial",
    "team-member": "团队成员 TeamMember",
  },
  价格和下载: {
    "pricing-card": "价格卡 PricingCard",
    "download-button": "下载按钮 DownloadButton",
    "qr-code": "二维码 QrCode",
  },
  订阅和上传: {
    "subscribe-field": "订阅框 SubscribeField",
    "file-upload": "文件上传 FileUpload",
  },
  页脚和提示: {
    "site-footer": "页脚 SiteFooter",
    "cookie-consent": "Cookie 提示 CookieConsent",
    "share-guide": "分享引导 ShareGuide",
  },
} as const satisfies Record<string, Record<string, string>>;
