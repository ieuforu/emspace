# 验证 alpha 发布包

在仓库根目录使用 [开发环境](../README.md#本地运行)。以下命令只在本地构建和测试，不会推送、部署或发布。

```sh
pnpm exec playwright install --only-shell chromium
pnpm release:check
cd dist
shasum -a 256 -c SHA256SUMS
```

- `emspace-0.1.0-alpha.1.tgz` 包含 ESM、声明、CSS、README、MIT 和 UI SDK 的 Apache 许可。检查脚本会把这份文件安装到隔离的 Vite 和 SSR 示例，验证组件代码与示例下载。
- `emspace-0.1.0-alpha.1-site.zip` 包含站点、分享封面、许可和各路由的入口文件。检查脚本用 Chromium 直接访问压缩包中的静态文件，验证查询参数、刷新与 404 返回首页。
- `SHA256SUMS` 对应同一轮生成的两个文件。重新构建后应重新验证。只需生成文件时可用 `pnpm release:prepare`。

## 静态托管

站点按域名根路径构建，资源地址以 `/assets/` 和 `/brand/` 开头。将 ZIP 解压到空目录即可用普通静态服务器预览。服务器应支持目录的 `index.html`，并在目录跳转时保留查询参数。自定义错误页使用 `404.html`，保留 HTTP 404 状态。子路径托管需要先调整构建和路由。

确定域名后，用 `SITE_ORIGIN=https://example.org pnpm release:check` 生成绝对分享图地址。将示例域名替换为实际 HTTPS 来源。未指定时使用站内路径。上线后应重新检查分享预览、`/ui?component=DatePicker`、`/examples?example=metrics` 和下载文件。

## 发布前检查

在干净的检出目录按 [验证说明](../README.md#验证) 完成类型、单元和三引擎浏览器测试。核对 [版本说明](../CHANGELOG.md)、包名、版本、目标仓库和 npm 账号。以下命令只演练本地包的发布参数。

```sh
npm publish ./dist/emspace-0.1.0-alpha.1.tgz --dry-run --ignore-scripts --tag alpha --access public --registry=https://registry.npmjs.org/
```

演练无法证明具备发布权限或包名可用。首次发布后需从官方源核对 `alpha` 指向的版本和完整性，在空项目安装测试。公开分享前另用未登录的浏览器验证仓库、下载与官网链接。
