# 换肤

各端的做法相同：在项目里另建一个 CSS，覆盖 `--ui-palette-brand-50` 到 `--ui-palette-brand-950`，写在主题之后。

这一篇的名字按管理后台、网站、桌面端写。移动端把其中的 `ui` 换成组件库的风格名，例如第一套是 `--soft-palette-brand-50`、`--color-soft-brand-solid`：写成 `ui` 的不起作用，也不报错。

黄、橙、浅绿这类亮的品牌色，按钮上的白字会看不清，还要再改四个：

```css
:root {
  --color-ui-brand-solid: var(--ui-palette-brand-400);
  --color-ui-brand-solid-hover: var(--ui-palette-brand-300);
  --color-ui-brand-solid-pressed: var(--ui-palette-brand-500);
  --color-ui-brand-on-solid: var(--ui-palette-brand-950);
}
```

写在 `:root` 里，不加 `@media`，浅色和深色都生效。

## 移动端的高度和字体

移动端另外有几个能改的，同样写在 `:root` 里。下面是第一套的名字，别的一套换掉 `soft`：

```css
:root {
  --height-soft-control-lg: 52px;
  --height-soft-field: 64px;
  --height-soft-row: 60px;

  --soft-font-family-regular: "Inter-Regular";
  --soft-font-family-medium: "Inter-Medium";
  --soft-font-family-semibold: "Inter-SemiBold";
  --soft-font-family-bold: "Inter-Bold";
  --soft-font-weight-regular: 400;
  --soft-font-weight-medium: 400;
  --soft-font-weight-semibold: 400;
  --soft-font-weight-bold: 400;
}
```

- 高度有 `control-xs` 到 `control-xl`（按钮这类控件）、`field`（文本框）、`row` 和 `row-lg`（列表的单行和双行），都是最小高度。
- 字体名是应用里注册的名字，四种字重各写一个，字重同时都改成 400：字体文件本身已经是粗的，再写字重，Android 可能又加粗一次。不写字体名就用系统字体。

## 核对对比度

改完按[设计里换肤的那一节](../design/foundations/README.md#换肤)核对对比度。品牌色接近红、橙时，再看两处分不分得清：红色的危险操作和品牌色的“取消”（移动端在操作菜单里，桌面端在删除的确认框里），输入框的焦点边和出错边。分不清就换一个离红远一点的品牌色。

## 深色的底色

深色的底色是略带蓝的灰，旁边是橙、黄这类暖色时看得出来，不影响使用。想去掉的话，把 `--ui-palette-neutral-0` 到 `--ui-palette-neutral-950` 换成深浅相同、不带颜色的灰；`--color-ui-bg-sunken`、`--color-ui-text-tertiary` 和 `--color-ui-text-disabled` 的深色是单独写的，也要一起换，再核对一遍对比度。

## 移动端改了没有变化

改了主题或换肤的 CSS，界面没有变化是正常的：Metro 不跟踪 `@import` 进来的文件。重启 Metro，或者把全局 CSS 随便改一处再存。更新组件库以后也一样。
