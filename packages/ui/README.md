# Emspace

A design system for Solid 2. Import `emspace/styles.css` once, then use the same components in the browser and on the server. The alpha API may change.

Emspace 为 Solid 2 提供 36 个组件、设计变量与交互函数。发布包包含客户端和服务端 ESM、TypeScript 声明与预编译 CSS。预览版的 API 仍可能调整。

## 安装 · Install

```sh
npm install emspace@alpha
```

```tsx
import 'emspace/styles.css'
import { Button } from 'emspace'

export function PrintButton() {
  return <Button onClick={() => window.print()}>Print</Button>
}
```

宿主提供 `solid-js` 和 `@solidjs/web`（均为 `^2.0.0`）。在 Vite 应用中照常使用 `@solidjs/vite-plugin`，TypeScript 设置 `jsx: "preserve"`、`jsxImportSource: "@solidjs/web"`、`moduleResolution: "bundler"`。使用预构建组件无需配置 StyleX 插件或单独安装 UI SDK。

## 从主题开始

在应用入口引入一次 `emspace/styles.css`，其中已包含主题变量和全部组件样式。主题色和阴影需要浏览器原生支持 CSS `light-dark()`。按场景把需要改变的属性放在祖先上，其他维度会继承。原生 dialog 和 popover 进入顶层后依然使用所在区域的主题。嵌套区域需要自己指定画布背景，组件不会自动绘制整块页面。

```tsx
import 'emspace/styles.css'
import { Button, cssTokens, Text } from 'emspace'

export function ReadingView() {
  return (
    <article
      data-font="serif"
      data-scheme="light"
      style={{ background: cssTokens.color.page, padding: cssTokens.space.lg }}
    >
      <h1>
        <Text variant="title">City notebooks · 城市手记</Text>
      </h1>
      <footer data-font="sans" data-accent="jade" data-density="compact">
        <Button>Subscribe</Button>
      </footer>
    </article>
  )
}
```

| 维度            | 默认值  | 其他值                     |
| --------------- | ------- | -------------------------- |
| `data-scheme`   | light   | dark                       |
| `data-accent`   | ink     | blue、jade、ember          |
| `data-density`  | default | compact、comfortable       |
| `data-material` | subtle  | flat、tactile、translucent |
| `data-radius`   | default | sharp、round               |
| `data-font`     | sans    | serif、mono                |

`cssTokens` 提供 `color`、`space`、`radius`、`shadow` 和 `motion` 五组 CSS 表达式。例如 `cssTokens.color.accent` 返回 `var(--ui-accent)`，颜色随元素所在区域的主题变化。

## 可选样式与交互依赖

全页应用还可引入 `emspace/page-scrim.css`，在 `html` 上用 `--ui-page-base` 指定画布底色，给同色的吸顶栏加 `data-ui-page-edge`。仅在应用控制整个页面时使用。

`Tooltip` 和 `Popover` 需要浏览器支持 CSS Anchor Positioning。命令面板和日期选择器会在首次打开时加载对应模块。

`@ui-sdk/core` 和 `@ui-sdk/solid` 的版本由组件包锁定。服务端构建包含由 [@ui-sdk/solid](https://github.com/vercel-labs/ui/tree/main/packages/solid) 的 Solid 源码编译而来的模块，随包附带 Apache-2.0 许可文本（`dist/LICENSE-ui-sdk`）。应用入口始终从 `emspace` 导入，交给工具链选择浏览器或服务端代码。
