# 第三方声明

本仓库收录了下面这些第三方内容，它们按各自的许可证提供，不适用本仓库的 MIT 许可证。

## 商标

微信、微信支付、支付宝的名称和标志归各自的公司所有。官方文件在 `design/foundations/logos/`，支付宝的标志在 `design/<端>/assets/logos/` 另有一份，组件库里也画了它们（移动端画在布局文件的“拼好的组件”页），来源和使用规则见 `design/foundations/README.md` 的“第三方标志”。代码里，支付方式的标志在装源码的三个端组件源码 `registry/<端>/ui/` 的 `basic/payment-logo.tsx` 和 `parts/payment-logo-images.ts`；移动端的包里不带标志，支付方式和微信登录的标志在展示应用 `apps/showcase-mobile-soft/src/components/` 的 `payment-logo.tsx`、`payment-logo-images.ts` 和 `social-logo.tsx`。收录它们只是为了在界面里指代对应的登录和支付方式。

文字里提到的 Apple、macOS、Windows、Android 等名称也归各自的公司所有。

## 字体

设计文件只引用字体的名称，仓库里没有字体文件。

## Material Symbols

移动端组件库里的勾和展开、收起的箭头用 [Material Symbols](https://github.com/google/material-design-icons)，按 [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0) 许可。

## Lucide

设计文件按名称引用 Lucide 的图标，`design/mobile/explorations/tabbar-transitions.html` 里写了几个图标的路径。`packages/mobile-soft/src/common/icons.tsx`、`packages/mobile-dense/src/common/icons.tsx` 和两个移动端展示应用的 `src/sample-icons.tsx` 里的图标大多取自 [Lucide](https://lucide.dev)。勾和展开、收起的箭头是照 [Material Symbols](https://github.com/google/material-design-icons)（Apache 2.0 许可）的样子另画的。

```text
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
