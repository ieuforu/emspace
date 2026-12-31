# 在独立项目中使用 Emspace

两个示例都安装本地生成的 `emspace.tgz`，只从 `emspace` 和 `emspace/styles.css` 导入。无需配置 StyleX 或单独安装 UI SDK。

- [vite-solid](vite-solid/src/main.tsx) 使用默认 Solid 插件。点击 Button，可观察到局部区域随 `data-theme` 在浅色和深色之间切换。
- [solid-start](solid-start/src/App.tsx) 使用 Solid 2 的 [Start 配置](solid-start/vite.config.ts)，同时开启 `start` 和 `ssr`。首屏由服务端输出。点击 Switch workspace，输入 `Stu` 后按 Enter，标题会从 Personal 变为 Studio。

## 手动运行

在仓库根目录运行以下命令。要体验服务端渲染，把第一行的 `vite-solid` 改为 `solid-start`。

```sh
example=examples/vite-solid
pnpm install --frozen-lockfile
pnpm pack:ui
version=$(node -p "require('./packages/ui/package.json').version")
cp "dist/emspace-$version.tgz" "$example/emspace.tgz"
cd "$example"
pnpm --ignore-workspace install
pnpm --ignore-workspace run dev
```

示例不属于仓库工作区。复制到仓库外时，保留 `emspace.tgz`，在新的目录中可以直接运行 `pnpm install` 和 `pnpm dev`。修改组件源代码后，重新打包并在干净的示例副本中安装，或运行自动验证。

## 自动验证

在仓库根目录安装依赖和 Chromium 后执行以下命令。

```sh
pnpm exec playwright install --only-shell chromium
pnpm test:package
```

[验证脚本](../scripts/test-package.mjs) 会重新打包，在工作区外新建两份临时项目，分别安装、检查类型并构建。它还使用 Chromium 操作开发和生产页面，检查样式和主题切换、仅引入 Button 的构建结果，以及 Command 的按需加载和键盘选择。SSR 测试先拦截客户端脚本，在服务端 HTML 中找到按钮，放行脚本后使用同一节点验证水合。
