# 升级装好的包

这篇说管理后台、网站、桌面端，移动端见[移动端的升级](mobile/install.md#升级)。

组件库和基础库 `@ui/base-web` 各有各的版本，组件库要求的基础库版本写在它的 `peerDependencies` 里，两个一起升：换掉 `vendor/` 里的 `.tgz` 和 `package.json` 里的文件名，重新安装，再运行类型检查，改了名或去掉的参数会一处处报出来。怎样算不兼容见[开发](development.md#版本怎么算)。

现在用的是本地包，版本号没变、内容变了时，直接重装换不上新的：锁文件里记着旧包的校验值，装着的还是旧内容。删掉 `node_modules/@ui` 和锁文件里的这几项再装，用 pnpm 的还要删掉 `node_modules/.modules.yaml`。

正开着 Vite 的先停掉，装完用 `npx vite --force` 开一次。不然可能整页空白，控制台报 `MenuRootContext is missing`：缓存里留下了两份 `@base-ui/react`，普通重启没有用。
