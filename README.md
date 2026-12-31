# Emspace · 分寸

基于 Solid 2、StyleX 和原生 HTML 的设计系统，使用 UI SDK 处理部分复杂交互。43 个组件共享键盘、焦点、状态与主题规则。每个产品可以分别选择字体、色彩、密度、圆角和材质。

[![Emspace · 分寸，基于 Solid 2 的设计系统](docs/brand/social.png)](https://ieuforu.github.io/emspace/)

[在线预览](https://ieuforu.github.io/emspace/) · [npm](https://www.npmjs.com/package/emspace/v/0.1.0-alpha.2) · [English quick start](README.en.md) · [参与贡献](CONTRIBUTING.md) · [版本说明](CHANGELOG.md) · [MIT](LICENSE)

[品牌素材与使用说明](docs/brand/README.md) · [页面截图](#实际页面截图)

## 用 Agent 搭页面

[Emspace Skill](skills/emspace/SKILL.md) 帮助 Agent 选择组件、组合表单、处理主题和验证交互。仓库内的项目入口位于 `.agents/skills/emspace`。例如可以输入「用 $emspace 做一个可搜索成员的权限设置页，支持键盘和窄屏」。

在其他 Solid 2 项目中使用时，先按[官网 Agents 页](https://ieuforu.github.io/emspace/agents/)的命令安装组件库，再将 [Skill ZIP](https://ieuforu.github.io/emspace/emspace-skill.zip) 解压到目标项目的 `.agents/skills/`（Codex）或 `.claude/skills/`（Claude Code）。压缩包包含可离线查阅的组件参考和 TSX 示例，版本见 `emspace/references/catalog.md`。

官网和 Skill 随 npm 的 alpha 版本发布同步更新。本地预览直接读取工作区源码，可能包含尚未发布的改动。要试用这些改动，安装本仓库依赖后运行 `pnpm build:skill`，将生成的 `dist/emspace-skill.zip` 与同一份源码生成的[本地组件包](#在项目中使用)配套使用。

## 本地运行

仓库使用 pnpm workspace。文档站在 [apps/docs](apps/docs)，组件、主题和类型在 [packages/ui](packages/ui)。两个独立的[接入示例](examples)放在工作区外，只通过安装包使用组件。

开发环境使用 Node.js 26 和 pnpm 12.31.0。已有本地副本时，直接从仓库根目录执行最后两行。

```sh
git clone https://github.com/ieuforu/emspace.git
cd emspace
pnpm install --frozen-lockfile
pnpm dev
```

打开 [首页](http://127.0.0.1:3000/)。点击、左右拖动或按方向键可以转动首页的蓝色立体图形。按 ⌘K 或 Ctrl+K 搜索页面和组件。在项目工作台，这个快捷键优先搜索项目。

| 入口                                                    | 可以动手试的内容                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [Components](http://127.0.0.1:3000/ui?component=Button) | 改属性、操作示例、复制随设置更新的 JSX，查阅关键参数和键盘行为。地址保留当前组件。   |
| [Tokens](http://127.0.0.1:3000/tokens)                  | 并排查看明暗配色，复制 CSS、JS 引用或实际颜色值，调整圆角，导出主题 JSON。           |
| [Typography](http://127.0.0.1:3000/typography)          | 分别试排中文、英文和混排正文，查看实际列宽、复制 JSX，比较等宽与比例数字。           |
| [Motion](http://127.0.0.1:3000/motion)                  | 操作按钮、复选框和开关，对比 7 个时长、3 条缓动曲线和 3 组弹簧，支持慢放和中途反向。 |
| [Agents](http://127.0.0.1:3000/agents) | 下载 Skill，复制安装路径和提示词，对比两版邀请表单的焦点与换行。 |
| [Craft](http://127.0.0.1:3000/craft)                    | 对比图标与文字对齐、按钮按压和加载、混排换行、拖动吸附等交互细节。                   |
| [Patterns](http://127.0.0.1:3000/patterns)              | 创建和编辑笔记、按主题筛选、运行命令、下载源码。另有邮箱校验、通知设置和删除恢复。   |
| [Playground](http://127.0.0.1:3000/playground)          | 在 5 组控件之间切换，保留当前页的输入。                                              |
| [Examples](http://127.0.0.1:3000/examples)              | 比较五种产品主题，查看组件用法，复制或下载四个独立示例。                             |
| [Projects](http://127.0.0.1:3000/projects)              | 筛选、排序、新建、编辑和删除项目。刷新后保留本地数据。                               |

先在真实组件里验证，再把前后对照留在 [Craft](apps/docs/src/examples/Craft.tsx)。可试用[按压幅度](http://127.0.0.1:3000/craft#cr-press)、[加载状态](http://127.0.0.1:3000/craft#cr-loading)、[混排换行](http://127.0.0.1:3000/craft#cr-type)和[拖动吸附](http://127.0.0.1:3000/craft#cr-drag)。例如在 [Menu direction](http://127.0.0.1:3000/craft#cr-menu) 打开 Magnify motion，分别从两边的 Move to 打开 Projects，观察子菜单从哪一侧移入。

正文渲染可参阅 [按需接入 Markdown](docs/markdown.md)。

可以直接试用 [日期范围](http://127.0.0.1:3000/ui?component=DateRangePicker)、[标签输入](http://127.0.0.1:3000/ui?component=TagInput)、[日期选择](http://127.0.0.1:3000/ui?component=DatePicker)、[多级菜单](http://127.0.0.1:3000/ui?component=Menu)、[右键菜单](http://127.0.0.1:3000/ui?component=ContextMenu)、[搜索多选](http://127.0.0.1:3000/ui?component=MultiSelect)、[自适应分栏](http://127.0.0.1:3000/ui?component=Resizable) 和 [标签页](http://127.0.0.1:3000/ui?component=Tabs)。把日期的 Period 切到 Q1 2024，打开日历后按 PageDown，可以检查从 1 月 31 日到闰日的焦点移动。在 Tabs 打开 Disable shared，按左右方向键可跳过禁用项。

首页与文档页的 **Customize** 共用预览偏好。用 **Copy theme** 复制包含主题属性的 JSX 容器，用 **Reset** 恢复默认风格并保留当前明暗模式。产品示例单独定义其视觉风格，切换预览偏好不会把所有产品改成同一种样式。

## 给一个新产品选样式

先放进一段会真正出现的内容，例如一条长项目名、一篇中英混排的文章，或一列含零值和退款的金额。再选与任务相关的规则。

- **读文章**。在 Typography 的 Reading 里选语言、换成自己的段落。打开 Text only，检查标题、段落和换行能否独立表达层次。把合适的行长与行高只用在正文区域。
- **比较数据**。需要纵向比较的金额和时间列启用等宽数字与末端对齐。保持相同的小数位数，在 Numbers 中切换地区格式、排序和行密度。
- **密集操作**。在 Alignment 中对比同一对输入框和按钮，检查文字、图标与点击区域。把中心线关掉再看一遍。用 Motion 的慢放检查连续点击和中途反向。
- **产品风格**。在 Examples 的 Compare themes 输入一段文字，对照五种样式。按钮只复制 [当前产品用到的主题属性](apps/docs/src/recipes/themes.ts)，局部颜色、插画和版式留在产品层。

[Studio notes](apps/docs/src/patterns/NoteWorkspace.tsx) 演示 [搜索与筛选](apps/docs/src/patterns/QueryTools.tsx)、命令面板和 [编辑工具栏](apps/docs/src/patterns/NoteEditor.tsx) 如何共享同一份状态。笔记区内用 ⌘/ 或 Ctrl+/ 打开命令。在编辑框内搭配 B、I、E、S 可加粗、设为斜体、插入行内代码或保存。切换笔记保留各自草稿，重新载入页面会重置。展开 View note source 可以逐个复制文件，或用 Download ZIP 下载全部三个文件。这个示例的自定义布局使用 StyleX，需要在宿主项目中配置编译器。

## 复用产品示例

在 Examples 中切换标签页，地址栏会保留当前示例。用 ⌘K 或 Ctrl+K 搜索产品名也可以直达。

- [Journal](http://127.0.0.1:3000/examples?example=journal) 给每一页单独写批注，翻页后再回来查看。
- [Audio](http://127.0.0.1:3000/examples?example=audio) 拖入本地音频，查看波形、定位和循环播放。音频只在本机读取。
- [Metrics](http://127.0.0.1:3000/examples?example=metrics) 切换指标和周期，在折线图上用方向键逐日对照上一周期。
- [Store](http://127.0.0.1:3000/examples?example=store) 选择口味、调整购物袋数量，用 Undo 恢复刚移除的商品。

点击 **View source** 可以查看使用的组件、复制单个文件或下载 ZIP。按下文安装 Emspace 后，把一个示例解压到 Solid 2 + Vite 项目的独立目录，渲染其中 `Example.tsx` 的默认导出。四个示例使用普通 CSS，无需在宿主配置 StyleX。下载包只含源码与资源，笔记、购物袋和本地音频均不会写入。

## 在项目中使用

在已有的 Solid 2 项目中执行以下命令。也可以先[在线试用组件](https://ieuforu.github.io/emspace/ui/?component=Button)。

```sh
npm install emspace@0.1.0-alpha.2
```

也可以用 `npm install emspace@alpha` 安装当前预览版。`alpha` 标签会随发布移动，升级时请查看[版本说明](CHANGELOG.md)并重新下载对应的 Skill。

如需测试自己的改动，先在仓库根目录打包。

```sh
pnpm pack:ui
```

把生成的 `dist/emspace-0.1.0-alpha.2.tgz` 复制到已有的 Solid 2 项目根目录，在该项目运行 `pnpm add ./emspace-0.1.0-alpha.2.tgz`。项目需要 `solid-js` 和 `@solidjs/web` 2.x。客户端和服务端入口由构建工具选择。样式已预编译，使用方无需配置 StyleX 或另装 UI SDK。主题依赖浏览器原生支持 CSS `light-dark()`。

在应用入口引入一次 `emspace/styles.css`，再按需导入组件。主题属性可以写在容器上，嵌套区域只覆盖需要变化的维度。

```tsx
import 'emspace/styles.css'
import { Button, Text } from 'emspace'

export function Library() {
  return (
    <section lang="zh-CN" data-font="serif" data-accent="jade" data-radius="sharp">
      <h1>
        <Text variant="display-sm">秋日书单</Text>
      </h1>
      <div data-font="sans" data-density="compact">
        <Button onClick={() => window.print()}>打印</Button>
      </div>
    </section>
  )
}
```

[组件文档](packages/ui/GUIDE.md) 介绍主题、动效、无样式交互函数和各组件的用法。全页应用可选用 `emspace/page-scrim.css` 处理模态遮罩。

## 参与开发

- [组件入口](packages/ui/src/index.ts) 定义对外 API。文档站开发时直接读取工作区源码，修改组件后可以即时预览。外部应用只使用包的公开入口。
- [tokens.ts](packages/ui/src/tokens.ts) 记录供文档和导出使用的数值。[tokens.stylex.ts](packages/ui/src/tokens.stylex.ts) 引用可继承的 CSS 变量。组件组合 [base.ts](packages/ui/src/base.ts) 中的排版、控件、焦点及表面样式。
- [apps/docs/src/catalog](apps/docs/src/catalog) 放组件示例与属性说明。[apps/docs/src/recipes](apps/docs/src/recipes) 放产品场景。文档站导航和定制工具放在 [apps/docs/src/studio](apps/docs/src/studio)。
- 浏览器按站点保存主题 `solid-ui:studio:1` 和项目 `solid-ui.projects.v1`。沿用原项目键。同一台机器的 localhost 和 127.0.0.1 使用不同的存储空间。笔记与购物袋只存在当前示例页，音频在设备上读取，图表使用样例数据，没有真实结算或后台服务。

[发布准备](docs/release.md) 介绍如何生成和验证安装包、静态站与校验文件。维护者可通过 [GitHub Actions 与 npm OIDC](docs/release.md#github-actions-与-npm-oidc) 演练和发布 alpha。

## 验证

```sh
pnpm typecheck
pnpm lint
pnpm test run
pnpm exec playwright install --only-shell chromium webkit firefox
pnpm test:browser
pnpm test:package
```

`pnpm test:package` 打出真实安装包，在仓库外的临时目录分别安装到 [Vite 客户端项目](examples/vite-solid) 和 [SSR 项目](examples/solid-start)，检查类型、开发与生产构建、样式、交互以及服务端渲染后的客户端接管。还会从文档站读取全部组件的默认代码示例，用安装包内的声明逐一检查类型。测试还会校验笔记源码包，并下载、解压和运行四个产品示例。

`pnpm test:browser` 会构建静态站点并在本地临时端口运行，覆盖中英文试排、200% 根字号下的窄屏布局、数字排序、动画反向和轨道边界、笔记编辑、主题对比、直达子页面时的样式、目录导航、主题保存和导出、剪贴板不可用时的手动复制、键盘、减弱动效、窄屏和项目增删改查。43 个组件的默认示例、主要页面和关键浮层都会执行 axe 检查。WebKit 还会模拟触屏点按和页面可见性切换，验证多选、菜单及通知计时。自动化结果无法覆盖实际读屏体验。

已有开发服务运行在 3000 端口时可执行 `USE_DEV_SERVER=1 node tests/browser.mjs chromium`。`pnpm build` 依次构建组件包和文档站，产物分别位于 `packages/ui/dist` 和 `apps/docs/dist`。执行 `pnpm serve` 预览文档站。

## 实际页面截图

[桌面浅色](docs/previews/overview.png) · [桌面深色](docs/previews/overview-dark.png) · [手机浅色](docs/previews/mobile.png) · [手机深色](docs/previews/mobile-dark.png)

[组件](docs/previews/component.png) · [明暗对照](docs/previews/tokens.png) · [字号表](docs/previews/typography.png) · [桌面动效](docs/previews/motion.png) · [手机动效](docs/previews/motion-mobile.png)

[中文阅读](docs/previews/reading.png) · [中英混排](docs/previews/mixed.png) · [手机英文深色](docs/previews/reading-mobile.png) · [笔记组合](docs/previews/patterns.png) · [主题对比](docs/previews/themes.png)

[阅读](docs/previews/journal.png) · [音频](docs/previews/audio.png) · [数据](docs/previews/metrics.png) · [商店](docs/previews/store.png) · [示例源码](docs/previews/source.png) · [手机数据对照](docs/previews/metrics-mobile.png)
