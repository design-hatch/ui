# 标志和商标

各端的规则相同。仓库里只收微信、微信支付、支付宝的标志和一个默认的品牌商标，其余由项目自己取得官方文件。

## 第三方登录

移动端的组件库是包，不带标志：微信的标志 `WechatLogo` 在展示应用的 `apps/showcase-mobile/src/components/social-logo.tsx`，项目复制到自己的 `components/` 里用，可以传给同目录里第三方登录按钮的 `logo`，也可以传给列表项的 `icon`。Apple 的标志不收：它的[设计资源](https://developer.apple.com/design/resources/)协议只许用来画界面稿，不许放进软件。其他平台由项目按官方文件做好传进来，几个项目都要用时，先在 [`design/foundations/`](../design/foundations/README.md) 登记官方文件和规则，再加到代码里。

## 支付方式

“支付方式标志 PaymentLogo”带微信支付、支付宝，只放项目已经接通的几种。各端的都在展示应用的 `src/components/payment-logo.tsx`，包里不带，由项目复制过去，移动端放进列表行 `ListRow` 的 `leading`，分割线的缩进传 68。支付宝的标志带渐变，画不成矢量，所以把官方的图缩到显示大小的 4 倍，写成 base64 放在 `payment-logo-images.ts`。

银联、云闪付和 Apple Pay 的标志不收，由项目接通以后自己取得官方文件，移动端按宽 40 以内传给 `leading`：银联和云闪付的标识要有银联的[书面授权](https://cn.unionpay.com/upowhtml/cn/templates/websiteTerms/websiteTerms.html)才能用；Apple 的素材不许随源码分发，标志从 [Apple Pay 营销指南](https://developer.apple.com/apple-pay/marketing/)下载。

## 品牌商标

组件库是包，里面的文件改不了，所以包里都不带品牌标志，在应用里写自己的商标组件，传给放标志的位置：

- 管理后台：`TopBar` 的 `children` 最前面，或者 `SideMenu` 的 `header`。
- 网站：`SiteHeader` 的 `leading`、`Drawer` 的 `header`，页脚由项目自己拼。
- 桌面端：`TitleBar` 的 `icon`，启动画面和关于窗口自己拼。

三个端的展示应用里各有一份“品牌标志 BrandLogo”（`src/components/brand-logo.tsx`），画的是共享库默认的商标，只用来占位，可以照它的写法换成自己的，不要直接用在正式的项目里。
