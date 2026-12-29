# 更新装好的组件

下面以移动端为例，管理后台把 `@ui-mobile` 换成 `@ui-admin`，网站换成 `@ui-web`，桌面端换成 `@ui-desktop`。

装好的源码归项目所有，可以随便改。更新要加 `--overwrite` 重新安装，它会连依赖的部件一起覆盖：只更新 `dialog`，改过的 `text.tsx`、`button.tsx` 也会还原成原版，没提交过的改动找不回来。所以留一个只放原版的分支，新旧两边由 git 合并。

## 留一个只放原版的分支

装好、还没改任何东西时，先提交一次，再留下这个分支。已经改过的项目，从当初安装的那次提交拉出来：

```bash
git branch ui-vendor
```

## 更新，或者再装别的组件

以后更新，或者再装别的组件，都先提交手上的改动，再在这个分支上装：

```bash
git switch ui-vendor
npx shadcn@4.24.1 add @ui-mobile/dialog --overwrite
git add -A && git commit -m "更新组件库"
git switch main && git merge ui-vendor
```

两边改了同一处，git 会报冲突，不会悄悄丢掉。

正开着 Vite 的先停掉，装完再开。不停的话，用 pnpm 的项目可能整页空白，控制台报 `MenuRootContext is missing`：缓存里留下了两份 `@base-ui/react`，普通重启没有用，要用 `npx vite --force` 开一次。

## 全部更新一遍

要把装过的全部更新一遍，还是在 `ui-vendor` 分支上，把上面的 `add` 换成下面这条。它按 `src/components/ui/` 里的文件名列出装过的，所以这个分支的这个目录里只能有组件库的文件：

```bash
npx shadcn@4.24.1 add @ui-mobile/theme $(find src/components/ui -name '*.ts*' | sed -E 's|.*/(.*)\.tsx?$|@ui-mobile/\1|') --overwrite
```

## 2026-12-27 以前装的项目

2026-12-27 起，只给组件内部用的部件改放在 `src/components/ui/parts/`。在那以前装的项目，要先这样全部更新一遍，再删掉留在旧位置的：

```bash
for file in src/components/ui/parts/*; do rm -f "src/components/ui/$(basename "$file")"; done
```

移动端的 `Divider` 同时从 `list.tsx` 拆了出来，改从 `@/components/ui/divider` 引入。
