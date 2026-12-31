# 验证 alpha 发布包

在仓库根目录使用 [开发环境](../README.md#本地运行)。以下命令只在本地构建和测试，不会推送、部署或发布。

```sh
pnpm exec playwright install --only-shell chromium
pnpm release:check
cd dist
shasum -a 256 -c SHA256SUMS
```

- `emspace-0.1.0-alpha.2.tgz` 包含 ESM、声明、CSS、README、MIT 和 UI SDK 的 Apache 许可。检查脚本会把这份文件安装到隔离的 Vite 和 SSR 示例，验证组件代码与示例下载。
- `emspace-0.1.0-alpha.2-site.zip` 包含站点、分享封面、许可和各路由的入口文件。检查脚本用 Chromium 直接访问压缩包中的静态文件，验证查询参数、刷新与 404 返回首页。
- `emspace-skill.zip` 包含带版本的目录、安装命令和 43 份组件参考。静态站的下载文件必须与它逐字节相同。
- `SHA256SUMS` 对应同一轮生成的这三个文件。重新构建后应重新验证。只需生成文件时可用 `pnpm release:prepare`。

## 静态托管

[文档站](https://ieuforu.github.io/emspace/) 由 [Pages 工作流](../.github/workflows/pages.yml) 自动部署。发布标签触发的 `npm alpha` 全部验证成功后，Pages 才会部署。手动重部署时在 `main` 上运行 GitHub Pages。两种路径都从 npm 读取 `emspace@alpha` 的版本并检出对应的 Git 标签，校验它属于 `main` 历史，自动部署还会核对触发发布的提交。普通分支推送和发布演练不更新官网。

工作流按 Pages 的域名和子路径构建站点，用 npm 上的实际安装包复查官网示例、Skill、主题切换和 SSR，再上传静态站文件。开发中的组件和 Skill 通过本地预览验证。

在本地复现 Pages 构建和路由检查时，运行以下命令。

```sh
(
  export SITE_BASE=/emspace/ SITE_ORIGIN=https://ieuforu.github.io
  pnpm build:site
  node scripts/test-static.mjs
  # 在已发布标签的干净检出目录中验证线上安装包
  version=$(node -p "require('./packages/ui/package.json').version")
  npm pack "emspace@$version" --ignore-scripts --prefer-online --pack-destination dist
  node scripts/test-package.mjs --packed
)
```

`SITE_BASE` 默认为 `/`，使用子路径时保留首尾斜线。`SITE_ORIGIN` 只接受不含路径的 HTTPS 来源，用于生成绝对分享图地址。静态服务器应支持目录的 `index.html`，跳转时保留查询参数，并用 `404.html` 作为自定义错误页，保留 HTTP 404 状态。上线后检查分享预览、[日期选择器](https://ieuforu.github.io/emspace/ui/?component=DatePicker)、[数据示例](https://ieuforu.github.io/emspace/examples/?example=metrics) 和 ZIP 下载。

## 发布前检查

在干净的检出目录按 [验证说明](../README.md#验证) 完成类型、单元和三引擎浏览器测试。核对 [版本说明](../CHANGELOG.md)、包名、版本、目标仓库和 npm 账号。以下命令只演练本地包的发布参数。

```sh
npm publish ./dist/emspace-0.1.0-alpha.2.tgz --dry-run --ignore-scripts --tag alpha --access public --registry=https://registry.npmjs.org/
```

演练无法证明具备发布权限或包名可用。首次发布后需从官方源核对 `alpha` 指向的版本和完整性，在空项目安装测试。公开分享前另用未登录的浏览器验证仓库、下载与官网链接。

## GitHub Actions 与 npm OIDC

[运行 npm alpha](https://github.com/ieuforu/emspace/actions/workflows/publish.yml) 时，选择 `main` 并点击 **Run workflow**。手动运行只执行检查和发布演练，即使选择标签也不会发布。也可从本地触发。

```sh
gh workflow run publish.yml --ref main
```

[工作流](../.github/workflows/publish.yml) 在 GitHub 托管的 Ubuntu 上运行。先检查标签与版本、类型、lint、单元测试、安装包、静态站和三个浏览器引擎。接下来在空目录下载已测的安装包，比较 SHA-256，执行 `npm publish --dry-run`。手动运行时，`check` 和 `rehearse` 应当通过，`publish` 和 `verify` 应当跳过。

### 首次绑定

1. 确认手动演练成功、包名归属和首发授权。若包尚不存在，先由维护者完成首次发布或[暂存新包](https://docs.npmjs.com/staged-publishing/)。暂存新包也会公开 `0.0.0-stage` 占位版本，批准暂存版本时需要 2FA。已发布的版本不能再用同一版本号发布。
2. 在 npm 包设置的 **Trusted Publisher** 中选择 GitHub Actions，用户填 `ieuforu`，仓库填 `emspace`，工作流文件填 `publish.yml`，Environment 留空。允许直接 `npm publish`，无需管理 dist-tags 的额外权限。无需在 GitHub 保存 npm Token。
3. 按 [npm 的绑定要求](https://docs.npmjs.com/trusted-publishers/)，首次成功的可信发布必须在创建配置后的两天内完成。准备好一个未发布的版本再绑定。如果首版已手动发布，等下一版就绪再配置。

### 发布一个新 alpha

将 `packages/ui/package.json` 的版本、安装说明和变更记录一起更新到 `main`。检查候选提交和 npm 当前版本。获得正式发布授权后，向原仓库推送新标签，名称为 `v` 加完整版本号，如 `v0.1.0-alpha.2`。标签必须指向 `main` 历史内的提交。推送普通分支、稳定版标签或更新已有标签都不会发包。

在 npm 工作流中，只有 `publish` 任务能申请 OIDC 身份。它会重新校验同一份安装包，跳过生命周期脚本并发布到官方源的 `alpha` 标签。独立的 `verify` 任务从官方源重新下载，对比校验值，并在空目录安装 `emspace@alpha` 验证版本。通过后查看 GitHub Pages 部署结果，核对[官网安装命令](https://ieuforu.github.io/emspace/agents/)和下载的 Skill，再从本次发布任务的 `alpha-<attempt>` 产物创建 GitHub 预发布。下载到空目录并执行 `shasum -a 256 -c SHA256SUMS`，将原始的三个文件和校验清单作为附件。站点 ZIP 面向根路径部署，GitHub Pages 使用单独验证的 `/emspace/` 子路径。

如果发布后验证失败，先运行 `npm view emspace dist-tags versions --registry=https://registry.npmjs.org/`，确认远端状态后再决定是否重试。不要移动已发布的标签，或为同一个版本替换安装包。
