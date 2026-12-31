# Emspace

Emspace 为 Solid 2 提供组件、设计变量与交互函数。发布包包含客户端和服务端 ESM、TypeScript 声明，以及预先提取的 CSS。

## 安装

在 Solid 2 项目中安装本版组件。

```sh
npm install emspace@0.1.0-alpha.2
```

从[官网 Agents 页面](https://ieuforu.github.io/emspace/agents/)下载 Skill，核对压缩包中 `emspace/references/catalog.md` 的版本与安装版一致。将 ZIP 解压到项目的 `.agents/skills/`（Codex）或 `.claude/skills/`（Claude Code）。

测试本地改动时，在仓库根目录执行 `pnpm install`、`pnpm pack:ui` 和 `pnpm build:skill`。将同一次检出的 `dist/emspace-0.1.0-alpha.2.tgz` 和 `dist/emspace-skill.zip` 配套使用。把安装包复制到目标项目根目录，执行 `pnpm add ./emspace-0.1.0-alpha.2.tgz`。

宿主提供 `solid-js` 和 `@solidjs/web`（均为 `^2.0.0`）。在 Vite 应用中照常使用 `@solidjs/vite-plugin`，TypeScript 设置 `jsx: "preserve"`、`jsxImportSource: "@solidjs/web"`、`moduleResolution: "bundler"`。使用预构建组件无需配置 StyleX 插件或单独安装 UI SDK。

在 Emspace 仓库根目录运行 `pnpm dev` 后，在 [组件目录](http://localhost:3000/ui) 试用 43 个组件。在 [设计变量](http://localhost:3000/tokens) 试排中英文、比较明暗配色、复制颜色值或导出当前主题。在 [排版](http://localhost:3000/typography) 对照中英文正文、数字列和控件中心线。也可以打开 [动效](http://localhost:3000/motion)、[组合示例](http://localhost:3000/patterns) 和 [项目管理](http://localhost:3000/projects) 检查真实内容、交互和窄屏排版。

## 从主题开始

根元素省略 `data-theme` 时跟随系统，设置 `light` 或 `dark` 可固定外观。旧的 `data-scheme` 仍可用，同一元素上优先使用 `data-theme`。应用负责保存用户偏好。

在应用入口引入一次 `emspace/styles.css`，其中已包含主题变量和全部组件样式。主题色和阴影需要浏览器原生支持 CSS `light-dark()`。按场景把需要改变的属性放在祖先上，其他维度会继承。原生 dialog 和 popover 进入顶层后依然使用所在区域的主题。嵌套区域需要自己指定画布背景，组件不会自动绘制整块页面。

```tsx
import 'emspace/styles.css'
import { Button, cssTokens, Text } from 'emspace'

export function ReadingView() {
  return (
    <article data-font="serif" data-theme="light" style={{ background: cssTokens.color.page }}>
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

| 维度            | 默认值   | 其他值                     |
| --------------- | -------- | -------------------------- |
| `data-theme`    | 跟随系统 | light、dark                |
| `data-accent`   | ink      | blue、jade、ember          |
| `data-density`  | default  | compact、comfortable       |
| `data-material` | subtle   | flat、tactile、translucent |
| `data-radius`   | default  | sharp、round               |
| `data-font`     | sans     | serif、mono                |

## 响应式布局

页面默认使用窄屏布局。在 `/tokens#breakpoints` 可以复制视口查询。六档最小宽度为 xs 380、sm 576、md 768、lg 1024、xl 1280、2xl 1536，单位为 CSS px。组件库导出 `breakpoints` 数值表与 `breakpointQuery('md')`，后者返回 `(min-width: 768px)`。

布局优先使用 CSS。复用卡片或工具栏时，在有可用宽度的父元素上设置 `container-type: inline-size`，再用 `@container` 调整子元素。用 `(pointer: coarse)` 增大触控目标。可在 `/craft#cr-responsive` 对照卡片在侧栏和宽屏中的表现。

交互行为确实依赖视口时，在 Solid 组件初始化时调用 `const wide = createBreakpoint('md')`，在响应式作用域或事件处理器中读取 `wide()`。服务端和首次水合返回 false，挂载后监听媒体查询，组件销毁时自动清理。

## 设计变量

应用可直接使用组件库的 CSS 表达式。先在入口引入一次 `emspace/styles.css`，再从 `emspace` 导入 `cssTokens`。

```tsx
import { cssTokens } from 'emspace'

const panelStyle = {
  background: cssTokens.color.panel,
  padding: cssTokens.space.lg,
  'border-radius': cssTokens.radius.md,
}
```

在 `/tokens` 页面可复制 CSS 变量、JS 引用或指定明暗模式下的颜色值。导出的 JSON 中，`cssTokens` 保留可直接用于样式的表达式，`palettes` 和 `surfaces` 记录两套实际配色。`resolved` 记录当前圆角、按根字号换算的密度尺寸（`densityPx`）和考虑系统减弱动效设置的时长（`durationMs`）。

| 用途                 | 读取方式                     | 示例                                                |
| -------------------- | ---------------------------- | --------------------------------------------------- |
| 查找主题变量名       | `colorRoles.active`          | `--ui-active`                                       |
| 在样式里引用颜色     | `cssTokens.color.active`     | `var(--ui-active)`                                  |
| 按当前材质绘制面板   | `cssTokens.color.panel`      | `var(--ui-panel)`                                   |
| 跟随控件密度对齐内容 | `cssTokens.space.fieldInset` | `max(0.5rem, var(--ui-control-padding) - 0.125rem)` |

基础灰阶 `--ui-gray-*` 和透明色 `--ui-alpha-*` 用于构建主题。页面和组件优先使用语义颜色。主操作的背景按默认、悬停、按住依次使用 `accent`、`hover`、`active`，前景使用 `onAccent`。切换按钮用 `aria-pressed` 表达松开后是否继续选中。面板、描边和遮罩分别使用 `cssTokens.color` 下的 `panel`、`stroke`、`scrim`，对应的明暗取值单独导出到 `surfaces`。

- [tokens.ts](src/tokens.ts) 导出 `typeScale`、`readingScale`、`spaceScale`、`radiusScale`、`densityScale`、`motionScale` 和 `colorRoles`，适合展示和导出。尺寸按 16px 根字号换算，字距使用 em，时间使用 ms。组件使用 rem 和相对行高，浏览器调整根字号时可以随之放大。
- [theme.css](src/theme.css) 提供可继承的主题变量。画布 `--ui-bg`、弱底 `--ui-surface` 和实色层 `--ui-raised` 独立配色。`--ui-panel` 和 `--ui-blur` 用于需要响应材质的表面。信息、成功、警告和错误使用独立的 OKLCH 配色。要导出解析后的颜色，可读取色块的 `getComputedStyle(el).backgroundColor`。
- [tokens.stylex.ts](src/tokens.stylex.ts) 向 StyleX 提供上述变量的引用，以及间距、圆角、层级和缓动常量。[base.ts](src/base.ts) 将它们组合成 `typography`、`field`、`control`、`choice`、`popover` 和 `feedback`。紧密嵌套的等距边缘按外圆角等于内圆角加内缩量处理。例如默认主题下，菜单外圆角为 12px，内缩 6px，条目圆角为 6px。
- `Text` 的 `variant` 支持 12 档字号，从 `micro` 到 `hero`，另有 `label` 和 `code`。传入时优先于旧的 `size`。界面正文可用 `body-sm`（14/20）、`body`（15/22）或 `body-lg`（16/24），辅助信息可用 `secondary`（13/18）和 `caption`（12/18）。默认字重为 400，强调用 `strong`（600）。标题使用 `heading-sm`（18/26）、`heading`（20/26）或 `title`（24/28），均为 600。标题语义仍由 h1 至 h6 表达。
- 大标题 `display-sm`、`display` 和 `hero` 默认使用所在区域的 `--ui-font`。在任意祖先设置 `--ui-font-display: var(--ui-font-serif)`，就能单独切换这三档字体，正文、普通标题和控件仍沿用各自的字族。StyleX 中可用 `font.displayFamily`。
- 密度作用于控件、菜单项和表格。默认密度下，`sm / md / lg` 按钮最小高度为 28、32、36px。触屏聚焦的输入框保留至少 16px 字号，避免输入时页面意外放大。

| 密度        | 标准控件最小高度 | 控件字号 | `--ui-control-padding` | 表格行高下限 |
| ----------- | ---------------: | -------: | ---------------------: | -----------: |
| compact     |               28 |       13 |                     10 |           36 |
| default     |               32 |       14 |                     14 |           46 |
| comfortable |               44 |       15 |                     18 |           56 |

## 正文和数字

把 `lang` 标在实际的语言区域。中、日、韩文字使用自然字距，从 `title` 起的四档标题行高为字号的 1.25 倍。嵌套的 `lang="en"` 可恢复英文标题字距。需要连续阅读时用 `data-ui-prose`，正文默认字号为 1rem。标题、段落、列表、引用、代码和表格共享排版规则。Markdown 请先渲染成可信的 HTML，Emspace 只提供样式。宽表格可放进带名称和 `tabindex="0"` 的 `role="region"` 容器，方便键盘横向滚动。见[富文本示例](http://localhost:3000/typography?view=rich)。

`Text` 和 `data-ui-prose` 在中、日、韩文区域使用严格换行，并在浏览器支持时调整中西文间距和行首标点。代码样式保留原有间距。用 `<span data-ui-keep="">38 km</span>` 让数字与单位一起换行，复制时文字不变。只包住能在一行内放下的短语。

| 语言             | 最大行长 | 行高 |
| ---------------- | -------- | ---- |
| 中文、日文、韩文 | 38ic     | 1.75 |
| 英文等其他语言   | 62ch     | 1.6  |

`ic` 按汉字的字宽计算，`ch` 按数字 0 的字宽计算。列宽受上级容器限制。可在局部设置 `--ui-measure` 和 `--ui-leading`，也可以直接用默认值。

```tsx
<article data-ui-prose lang="zh-CN" style={{ '--ui-measure': '34ic', '--ui-leading': '1.8' }}>
  <h2>沿海慢车</h2>
  <p>早上 6:18，海边的小站还没开灯。</p>
</article>
```

`<Text numeric="tabular">09:42</Text>` 为会变化的金额、时间和计数启用等宽数字，`numeric="proportional"` 适合行文中的数字。效果取决于字体是否提供相应字形。列宽、币种、小数位和缺失值由使用方决定。

## 无样式行为

这些函数从 `emspace` 导入。使用 Solid 2 的 getter 传递动态值，在事件处理函数中更新状态。

- `nextListIndex(key, current, count, options)` 处理方向键、Home、End、RTL、禁用项和循环。返回 `undefined` 时让浏览器继续处理原始按键。
- `createSelection({ items, key, value?, disabled?, onChange? })` 按稳定键跟踪单选项。读 `current()` 或 `index()`，使用 `select(item)` 和 `move(key, options?)` 发出变更。传入受控值时等待上层接受变更。无可用条目时返回 `undefined` 和索引 -1。
- `createOverlay(open, show, hide)` 管理挂载及退场，`createAnchored(open, trigger, close, focus?)` 为原生弹出层补充锚点和外部点击、焦点移出处理。返回的 `mounted` 用于 `Show`，`ref` 绑定到面板元素。
- `createSpring(target, options?)` 返回跟随数字目标的 getter。可选 `stiffness`、`damping`、`mass` 和 `precision`，都应为正有限数。传入可选的 `playbackRate: () => number` 调节速度，倍速必须是正有限数。中途改变目标或倍速时保留弹簧位置和速度，系统切换为减少动态效果时直接到达终点。用于视觉反馈时，键盘焦点和可访问性状态应始终跟随实际目标。

```tsx
import { createSignal } from 'solid-js'
import { Button, createSpring } from 'emspace'

export function Reveal() {
  const [shown, setShown] = createSignal(false)
  const offset = createSpring(() => (shown() ? 12 : 0))
  return (
    <Button aria-pressed={shown() ? 'true' : 'false'} onClick={() => setShown((value) => !value)}>
      Details{' '}
      <span
        aria-hidden="true"
        style={{ display: 'inline-block', transform: 'translateX(' + offset() + 'px)' }}
      >
        →
      </span>
    </Button>
  )
}
```

按压、颜色反馈、提示、菜单、位置切换、对话框和抽屉分别使用 80、120、140、160、200、240、300 ms。减少动态效果时以上过渡归零，禁用按压缩放与循环动画。减少透明度时半透明面板切回实色。

- `Icon` 使用 24 单位的 SVG 网格和 currentColor。`weight` 支持 `regular`、`medium`（默认）和 `bold`，小尺寸会补偿描边。默认是装饰图标，独立表达含义时传 `label`。`IconButton` 必须传 `label`，例如 `<IconButton icon="close" label="Close" />`。
- `Field` 接收 `label`、`description`、`error`、`detail`、`disabled` 和 `required`。把回调参数直接展开在控件上，自动关联标签和说明。原生输入元素负责约束校验，业务错误由调用方传入。容器用 `data-invalid`、`data-disabled` 和 `data-required` 暴露状态。只需标签时可单独用 `Label`。

## 组合组件

下面的表单使用普通 CSS 布局，控件从父级继承主题。

```tsx
import { Badge, Button, Card, Field, Input } from 'emspace'

export function Profile() {
  return (
    <Card tone="raised" pad>
      <form style={{ display: 'grid', gap: '0.75rem' }}>
        <div>
          <Badge tone="accent" align="text">
            Profile
          </Badge>
        </div>
        <Field label="Display name" description="Visible to your team." required>
          {(attrs) => <Input {...attrs} name="name" autocomplete="name" />}
        </Field>
        <Button type="submit">Save</Button>
      </form>
    </Card>
  )
}
```

- `Button` 默认 `type="button"`，提交时显式指定 `submit` 并放在表单内。可选 `primary / secondary / outline / ghost` 和 `sm / md / lg`。默认主题的独立按钮采用胶囊形，输入框圆角为 8px。可在外层用 `--ui-action-radius` 和 `--ui-field-radius` 分别调整。三种尺寸按下时分别缩至 97%、97.5% 和 98%。
- 跳转到目标地址时用 `<ButtonLink href="/projects">查看项目</ButtonLink>`。它保留原生链接的键盘和菜单行为。传 `external` 默认在新标签页打开，显式 `target` 优先。`_blank` 自动补齐 `noopener noreferrer`。`disabled` 会移除地址和 Tab 停靠点，阻止激活。
- `Button` 和 `ButtonLink` 默认跟随主题圆角。传 `pill` 使用胶囊形，传 `pill={false}` 使用小圆角。直接放入的 `Icon` 默认为 18px，显式 `size` 优先。行首或行尾的 ghost 操作可用 `opticallyAlign="start"` 或 `"end"` 让内边距伸入预留的空白。全宽模式 `block` 优先保持两侧边界。见 [Craft 对齐示例](http://localhost:3000/craft#cr-link)。
- 请求期间用 `<Button loading={saving()}>保存更改</Button>`。保持原来的文字和图标，组件会在原位淡入加载指示器，保留焦点、可访问名称和布局尺寸，同时设置 `aria-busy` 和 `aria-disabled` 并阻止重复激活。`IconButton` 同样支持 `loading`。请求成功或失败后应清除加载状态，表单有其他提交入口时还需在提交处理函数中防重。
- `Input` 负责单行输入，标签和错误提示由使用方组合。使用 `aria-invalid="true"` 触发错误样式，用 `aria-describedby` 关联提示。
- `Card` 默认 `inset`，可选 `raised`。用 `pad` 开启内边距。
- `Text` 与 `Badge` 渲染为 span，标题、标签等语义由外层 HTML 提供。
- `Badge` 提供 `soft`、`outline` 和 `solid` 三种外观。默认尺寸为 `sm`。在 16px 根字号下，`sm / md / lg` 的单行高度为 20、22、24px，未指定尺寸的图标相应为 12、16、16px。用 `pill` 增加圆角和两侧留白，`dot` 添加装饰性圆点。请始终保留状态文字。
- `Badge` 默认按外框对齐，适合一排标签。放在文字列开头时，用 `align="text"` 让底色向行首伸出，标签文字与上下文对齐。请给这一侧留出至少一个标签内边距，避免裁切。通过 `--ui-badge-padding` 同步调整水平内边距和伸出距离，中号默认 0.375rem。可在 [Craft](http://localhost:3000/craft#cr-badge) 对比中英文。
- 原生元素封装保留对应的事件、ref 和可访问性属性。父元素可使用 `data-theme="dark"`。如果项目已配置 StyleX，可以通过 `xstyle` 追加覆盖样式，支持数组与条件样式。

## 表单

- 在 `Input` 两端用 `startAdornment`、`endAdornment` 放图标或单位。需要清除时绑定 `value`，并传 `onClear={() => setQuery('')}` 和 `clearLabel="清空搜索"`。清除后焦点回到输入框。
- `<Textarea rows={3} autoResize maxRows={7} />` 随输入增减高度，第八行开始在框内滚动。保留手动调节时省略 `autoResize`。
- 自由输入多个值用 [TagInput](src/TagInput.tsx)。`value` 是字符串数组，按 Enter 或逗号提交，也可粘贴多行。超过 `maxTags` 的文字会留在输入框内。空输入时按 Backspace 聚焦上一个标签，再按一次删除。设置 `name` 后用 `FormData.getAll(name)` 读取。

- `Checkbox`、`Radio`、`Switch` 都使用原生 input。用 label 提供名称，用相同的 `name` 组合单选项。绑定 `checked` 时通过 `onChange` 同步信号。
- 全选框用 `checked={all}` 表示全部选中，用 `indeterminate={some && !all}` 表示部分选中。两者都从子项推导。半选只改变显示和读屏状态，表单提交仍由 `checked` 决定。
- `Switch` 的表单值立即生效。连续切换时，滑块从当前位置和速度转向新目标。启用减少动态效果时直接到位。在 [Craft](http://localhost:3000/craft#cr-reversal) 点击 Play reversal，可对照两个滑块的实际轨迹。
- `Select` 接收原生 option 和 optgroup，`Textarea` 默认四行，可纵向调整高度。点击 `Select` 或其标签时保留原生焦点，Tab 导航或用键盘选择时显示焦点环。强制颜色模式始终保留焦点轮廓。`Textarea` 和 `Input` 在编辑期间持续显示焦点。

## 交互

- `Tabs` 接收 `label` 和 `items`。每项有唯一的 `value`、可见的 `label` 和渲染函数 `panel`。默认选中首个可用项，也可以传 `value` 和 `onValueChange`。单项可设 `disabled: true`。左右键按阅读方向循环切换，Home / End 跳到首尾可用项，均跳过禁用项。所有项都禁用时不显示面板。默认挂载所有面板。传入 `lazy` 后仅在首次访问时挂载面板内容，之后保留表单状态。
- `Accordion` 用 `summary` 指定标题。同组使用相同的 `name`，每次只展开一项。各组使用不同的名称。标题用于切换，正文可选中复制。原生 CSS 控制展开与收起，开启减少动态效果后即时切换。
- `Dialog` 用 `open` 控制原生模态框，`title` 提供可访问名称。在 `onClose` 里把状态设回 false，同步 Esc 和关闭按钮操作。可用 `autofocus` 指定初始焦点。
- `Menu` 接收触发按钮的 `label` 和 `items`，每项包含 `label`、`onSelect` 和可选的 `disabled`。用 `{ group, items }` 分组，用 `{ label, items }` 创建子菜单。`shortcut` 指定当前菜单中的单字符快捷键，只在焦点所在的菜单层级生效。上下键移动，右方向键打开子菜单，左键或 Esc 返回上一级，Enter 执行。
- [ContextMenu](src/Menu.tsx) 与 `Menu` 共用 `label` 和 `items`。将目标内容放进子元素，右击、长按、聚焦后按 Shift+F10 或点旁边的更多按钮都可打开。传 `disabled` 或所有操作都不可用时禁止打开。
- `Tooltip` 在悬停或键盘聚焦时显示补充说明，按 Esc 隐藏。把回调提供的 id 绑定到触发元素的 `aria-describedby`。触屏用户需要的关键信息应直接可见。
- 单行相邻按钮可以用 `<div data-ui-button-row="">` 包裹，直接放入按钮或用 `Tooltip` 包裹的按钮。用 `--ui-row-gap` 调整间距（默认 0.5rem）。左右按钮各接收一半空隙内的点击，首尾不会向外扩展。按下时保留固定的点击范围。不要用它串联无关操作或覆盖按钮的 `::before`。在 [Craft](http://localhost:3000/craft) 打开 Show hit areas 可查看边界。
- 从 `emspace` 导入 `TooltipGroup` 包住一组相邻的 `Tooltip`，不会生成额外的 DOM 元素。首次悬停默认等待 300 毫秒，用 `openDelay` 调整，传 `disabled` 暂停提示。提示出现后，离开当前项的 300 毫秒内移入同组另一项会立即切换。离开更久、点击或按 Esc 后恢复初始等待。键盘聚焦始终直接显示。在 [Craft](http://localhost:3000/craft) 比较两种行为，在 [Tooltip 示例](http://localhost:3000/ui?component=Tooltip) 复制分组代码。

```tsx
<Tooltip text="Restore the original name">
  {(id) => (
    <Button tone="secondary" aria-describedby={id} onClick={resetName}>
      Reset
    </Button>
  )}
</Tooltip>
```

`Tooltip` 和 `Popover` 通过 `showPopover({ source })` 把当前触发元素设为隐式锚点，由 CSS Anchor Positioning 处理跟随、翻转和视口边界。要求浏览器支持隐式锚点、`position-area`、`position-try-fallbacks` 和 `anchor-size()`，不提供 JS 定位回退。完整组合示例见 [预览页源码](../../apps/docs/src/routes/playground.tsx)。

## 浮层的挂载和退场

`Dialog`、`Drawer`、`Popover`、`Combobox` 和 `Toast` 共用 [overlay.ts](src/overlay.ts)。打开时挂载内容，关闭时立即停用交互，等待透明度和变换过渡都结束再卸载。退场中重新打开会取消卸载。开启减少动态效果后直接关闭。

`Menu`、`ContextMenu`、`MultiSelect` 和 `DatePicker` 使用 UI SDK 管理弹出层、键盘导航与焦点。外观和进退场样式使用本地 [StyleX 规则](src/base.ts)。窄屏时子菜单沿纵向展开。Menu 和 ContextMenu 根据定位后的 `data-side` 从触发项一侧移入，关闭时原路返回。可在 [Craft](http://localhost:3000/craft#cr-menu) 放慢并比较菜单方向。

保持 `<Dialog open={open()} ...>` 本身挂载，让组件内部处理退场。需要跨次打开保留的草稿应放在父组件里。

当前主题变量和 `color-scheme` 在应用外壳上。原生 `showModal()` 和 `showPopover()` 可以在保留 DOM 祖先关系的同时进入浏览器顶层。如果以后需要用 Portal 把浮层挂到 `body`，应同步主题到挂载点，或在应用外壳内设置专用容器。

### iOS Safari 边缘取色

整页应用可像 [App.tsx](../../apps/docs/src/App.tsx) 一样在入口额外写入 `import 'emspace/page-scrim.css'`。在 `html` 上用 `--ui-page-base` 指定画布底色，给同色的吸顶栏加 `data-ui-page-edge`。在 iOS WebKit 上，首层 Dialog、Command 和 Drawer 打开时由 `html::after` 覆盖整页，并同步状态栏取色。原生 `showModal()` 继续管理焦点和背景交互，嵌套弹窗保留自己的原生遮罩。

这份样式需要根元素随文档内容撑高，且 `html::after` 可用。若宿主已占用该伪元素，或使用固定高度的根元素和自定义滚动容器，可以只引入 `emspace/styles.css`，沿用原生遮罩。

检查时用 iPhone Safari 打开组件目录，滚动后分别打开、关闭弹窗、命令面板和带输入框的抽屉。确认上下栏没有白带，关闭后恢复页面底色和原滚动位置。桌面 WebKit 测试只覆盖页面行为，浏览器工具栏需要在移动端单独检查。

## 反馈和数据

在 [Showcase](../../apps/docs/src/examples/Showcase.tsx) 查看小例子，在 [Projects](../../apps/docs/src/routes/projects.tsx) 查看带表单的组合用法。

- [EmptyMessage](src/EmptyMessage.tsx) 用于尚无内容或筛选结果为空的区域。说明原因并给出恢复路径，例如 `<EmptyMessage title="没有匹配的文件" actions={<Button onClick={reset}>清除筛选</Button>} />`。加载中的区域用 Skeleton 或 Spinner。
- 正文里的跳转使用 [TextLink](src/TextLink.tsx)，默认继承文字颜色并带下划线。可用 `primary` 强调，`underline` 控制下划线。按钮式跳转使用 ButtonLink。
- `Avatar` 接收 `name` 和可选的 `src`。图片加载中或失败时依次选用 `icon`、`overflowCount` 或姓名首字母。人数用完整的名称描述，例如 `<Avatar name="另有 1200 位成员" overflowCount={1200} />`。紧邻可见姓名时传 `decorative`。默认直径 1.75rem，`small` 为 1.5rem，`size` 直接指定像素值。
- `Separator` 默认水平排列。传 `vertical` 切换方向，纯装饰分隔线传 `decorative`。
- `Spinner` 单独使用时提供 `label`，旁边有加载文字时省略。`Skeleton` 支持 `round`，在外层内容区标注 `aria-busy`。
- `Alert` 用 `tone` 区分 neutral、info、success、warning 和 danger。默认为中性描边，传 `variant="soft"` 可改用浅色底。用 `indicator={false}` 隐藏图标。把按钮放入 `actions`，空间不足时自动移到正文下方，长说明可设 `actionsPlacement="bottom"`。默认是静态说明，动态通知可用 `role="status"`，紧急错误可用 `role="alert"`。
- 在页面组件内调用 `const toaster = createToaster()`，保持 `<Toast toaster={toaster} />` 挂载。调用 `toaster.show('Saved')` 显示最新一条消息，默认 4 秒后消失，悬停、聚焦或页面切到后台时暂停计时。恢复后从剩余时长继续。第二个参数传 0 可保留至手动关闭。
- `Slider` 使用原生 range，读 `event.currentTarget.valueAsNumber`。抓取时滑块放大，松手后回弹，值仍遵循原生步进。可直接传 `marks={[0, 50, 100]}`，也可用 `list` 关联 `datalist` 设置常用刻度，刻度的吸附行为由浏览器决定。`Progress` 要求 `label` 和数值 `value`，默认范围 0 到 100。可传正数 `max`，包括小数。使用 `aria-valuetext` 可以提供带单位的进度描述，例如「已上传 24 个文件中的 15 个」。
- [CodeBlock](src/CodeBlock.tsx) 接收原始字符串，例如 `<CodeBlock title="main.ts" language="ts">{source}</CodeBlock>`。指定语言后按需加载高亮，不支持的语言保留原文。长行默认横向滚动，传 `wrap` 自动换行。复制失败时选中原文，方便手动复制。用 `copyable={false}` 隐藏复制按钮。
- `Table` 使用原生表格，传 `label`、`rows` 和 `columns`。列用唯一的 `label`、`cell(row)` 和可选的 `compare(a,b)` 定义，排序不会改动上游数组。金额或数量列可设 `numeric: true`，列标题和数值会按末端对齐，排序箭头留在标题前方。表格默认使用 `figures="tabular"`，传 `figures="proportional"` 可将数值列切换为比例数字。比较原始值，再在 `cell` 中做格式化。可用 `empty` 替换空状态。表格需要横向滚动时，Tab 可以停在外层滚动区域，用方向键查看其余列。

## 选择和浮层

- [SegmentedControl](src/SegmentedControl.tsx) 用于短选项中选一个值。传 `label`、`options={[{value: 'day', label: '日'}, {value: 'week', label: '周'}]}`、`value` 与 `onValueChange`。方向键跳过禁用项。用 `block` 平分容器宽度，切换整块内容面板用 Tabs。
- 简单表单使用原生 `Select`。可搜索的单选用 [Combobox](src/Combobox.tsx)，传 `label`、`options`、`value` 和 `onValueChange`。每个 `ComboOption` 包括唯一的 `value`、显示名 `label` 和可选的 `hint`。方向键导航，Enter 确认，Esc 放弃搜索。传 `name` 时表单提交选中值。
- `Combobox` 的 `disabled` 禁用整个控件，该字段不参与表单提交。仅禁用单项时设置 `ComboOption.disabled`，例如 `{ value: 'beta', label: 'Beta', disabled: true }`。禁用项仍可被搜索到，方向键会跳过它，点击不会触发 `onValueChange`。当搜索结果全部禁用时，Enter 不会选中任何项。禁用当前选项会保留已有的受控值。
- [MultiSelect](src/MultiSelect.tsx) 使用同样的 `ComboOption` 结构，支持单项禁用。传入唯一值组成的 `value` 数组，在 `onValueChange` 里接收更新后的数组。输入可搜索，Enter 切换选择，输入为空时 Backspace 移除最后一项。达到 `maxSelected` 后仍可移除。传 `name` 后用 `FormData.getAll(name)` 读取多个同名字段。
- 两种搜索框都支持 `clearable` 和 `clearLabel`。清除单选返回空字符串，清除多选返回空数组。可用 `placeholder` 和 `empty` 设置本地语言的占位提示与无结果提示。`MultiSelect` 还可传 `triggerLabel="切换团队列表"` 和 `removeLabel={team => '移除' + team + '团队'}`。回调收到的是选项的显示名称。
- [DateRangePicker](src/DateRangePicker.tsx) 传入 `{start: '2024-02-26', end: '2024-03-03'}`。第一次选择只预览，第二次选择按日期顺序提交，Esc 放弃草稿，清除返回 `undefined`。`maxRangeDays` 包含首尾两日。`shortcuts` 每项提供 `label`、`start` 和 `end`。匹配快捷范围时，触发器显示对应名称。两个日期按顺序以相同的 `name` 提交。
- [DatePicker](src/DatePicker.tsx) 首次打开时加载 [日历](src/DatePickerCalendar.tsx)，加载期间按 Esc 取消打开。触发器显示 MM/DD/YY，表单值使用 YYYY-MM-DD 字符串。可传 `min`、`max` 和 `name`。无效或超出范围的日期显示为空，最小值大于最大值时禁用。可用 `triggerShowIcon={false}` 隐藏图标。清除返回空串。单日和范围选择器都支持 `clearable`，可在触发器上直接清除，传 `clearLabel` 自定义按钮名称。方向键移动一天或一周，Home / End 移到周首或周末，PageUp / PageDown 切换月份，加 Shift 切换年份。当前日历以周日为首列，月份为英文。
- `Popover` 的 `label` 命名按钮和面板。传入 `trigger` 自定义按钮内容，子元素也可用 `(close) => ...` 主动关闭。Esc 返回触发按钮，焦点移出或点击外部关闭。将触发按钮设为禁用也会关闭面板，重新启用时保持关闭。
- `Drawer` 与 `Dialog` 的受控接口相同，复用原生模态框和退场逻辑。
- [Command](src/Command.tsx) 保留原生 Dialog 和 StyleX 主题。首次打开时按需加载 [UI SDK 的命令列表](src/CommandContent.tsx)，加载期间可先输入。每项的 `value` 需要唯一，按 `label` 和 `hint` 的组合文本搜索。设置 `disabled: true` 可展示暂不可执行的命令。↑ / ↓ 循环高亮，Enter 执行，空结果时不会执行。Esc 先清空搜索词，搜索框为空时关闭。选择后先调用 `onClose()`，再调用 `onSelect(value)`。页面负责注册和清理快捷键，Projects 优先响应 ⌘K 或 Ctrl+K，笔记区使用 ⌘/ 或 Ctrl+/。
- [Resizable](src/Resizable.tsx) 接收 `first` 和 `second` 两块内容，`label` 为分隔条命名。默认左右排列，设 `orientation="vertical"` 改为上下排列。设置 `orientation="auto"` 后，组件可用宽度小于 14rem 时改为上下排列，放宽后恢复左右排列。两块各至少占 20%，第一块初始占 40%。用 `minSize` 和 `defaultSize` 调整百分比，`onSizeChange` 返回第一块的百分比。可拖动或聚焦后按方向键调整，按住 Shift 加大步长。开启 `collapsible` 后用 Enter 折叠或还原第一块。可选的 `snapToCenter` 默认关闭。开启后，拖到中线附近时会高亮分隔条，松手后两栏等宽。拖动期间按 Esc 取消，方向键仍可精细调整。

## UI SDK 依赖

[Command](src/CommandContent.tsx)、[DatePicker](src/DatePickerCalendar.tsx)、[Menu 与 ContextMenu](src/Menu.tsx)、[MultiSelect](src/MultiSelect.tsx) 和 [Resizable](src/Resizable.tsx) 封装了 UI SDK。使用方从 `emspace` 导入。命令列表和日历在首次使用时加载。

`@ui-sdk/core` 和 `@ui-sdk/solid` 的版本由组件包锁定。服务端构建包含由 [@ui-sdk/solid](https://github.com/vercel-labs/ui/tree/main/packages/solid) 的 Solid 源码编译而来的模块，随包附带 Apache-2.0 许可文本（`dist/LICENSE-ui-sdk`）。应用入口始终从 `emspace` 导入，交给工具链选择浏览器或服务端代码。
