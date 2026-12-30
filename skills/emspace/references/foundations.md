# 基础与主题

宿主提供 Solid 2 的 `solid-js` 和 `@solidjs/web`。Vite 项目沿用 Solid 插件，TypeScript 使用 `jsx: "preserve"` 与 `jsxImportSource: "@solidjs/web"`。预构建的 Emspace 已提取 CSS，使用普通组件无需新增 StyleX 插件或 UI SDK。保持现有的 SSR 和 hydration 入口。

## 让主题在使用处生效

主题属性向下继承。先找现有主题根，局部只改变需要的轴。可选值见包内 `ThemeOptions`。例如编辑区可保持默认密度，只给数据表外层设置 `data-density="compact"`。暗色使用 `data-theme="dark"`，主题根还需要画出背景。

```tsx
import 'emspace/styles.css'
import { cssTokens, Text } from 'emspace'

export function ReadingPanel() {
  const { color, space } = cssTokens
  return (
    <section
      data-font="serif"
      style={{ background: color.page, color: color.text, padding: space.xl }}
    >
      <h2>
        <Text variant="title">城市手记</Text>
      </h2>
    </section>
  )
}
```

- 布局写在宿主元素上。组件的 `class` 和 `style` 通常由 StyleX 管理。已有 StyleX 工具链时可按类型使用 `xstyle`。避免覆盖内部选择器或通配重置按钮、输入框、弹层的颜色和尺寸。
- `cssTokens` 导出 color、space、radius、motion 和 shadow。保留表达式，避免把某个主题下的计算值复制进另一个主题。页面用 color.page，弱分区用 surface，实底用 raised，响应材质的面板用 panel。正文用 text，辅助信息用 muted。主操作背景依次用 `color.accent`、`color.hover`、`color.active`，前景用 `color.onAccent`。按住和持续选中分开处理。
- 标签与控件的间距交给 Field。与输入框文字对齐时用 `cssTokens.space.fieldInset`，让内缩跟随密度。相邻操作可以从 space.sm 开始，字段间试 space.field，跨组再加大。紧贴的嵌套曲面可用 radius.md 包住 radius.sm，内缩 space.xs。用留白或细分隔线表达同一个任务内的分组。
- Text 输出 span，标题语义放在 h1 至 h6。界面正文用 `body`（15/22）或 `body-lg`（16/24），紧凑说明用 `body-sm`（14/20）。标明实际语言的 `lang`，长文使用 `data-ui-prose`。在 `/typography?view=scale` 对照字号、行高和图标。对齐金额或动态计数可用 `numeric="tabular"`。宿主容器可用 `font-family: var(--ui-font)` 继承当前字族。

## 响应式布局

视口断点从小到大为 xs 380、sm 576、md 768、lg 1024、xl 1280、2xl 1536，单位为 CSS px。页面从窄屏开始，使用最小宽度逐步增加列。行为需要响应视口时，在组件初始化时调用 `createBreakpoint('md')`，读取返回的访问器。服务端和首次水合返回 false。局部卡片和工具栏优先依据上级容器的可用宽度调整。触控目标用 `pointer: coarse` 判断。可在 `/craft#cr-responsive` 拖动卡片验证。
