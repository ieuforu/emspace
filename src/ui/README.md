# Solid UI

运行 `pnpm dev` 后，在 [组件目录](http://localhost:3000/ui) 试用 36 个组件。在 [设计变量](http://localhost:3000/tokens) 试排中英文、比较明暗配色、复制颜色值或导出当前主题。在 [排版](http://localhost:3000/typography) 对照中英文正文、数字列和控件中心线。也可以打开 [动效](http://localhost:3000/motion)、[组合示例](http://localhost:3000/patterns) 和 [项目管理](http://localhost:3000/projects) 检查真实内容、交互和窄屏排版。

## 从主题开始

在应用入口引入一次 [theme.css](theme.css)。按场景把需要改变的属性放在祖先上，其他维度会继承。原生 dialog 和 popover 进入顶层后依然使用所在区域的主题。嵌套区域需要自己指定画布背景，组件不会自动绘制整块页面。

```tsx
import './ui/theme.css'
import { Button, Text } from './ui'

export function ReadingView() {
  return (
    <article data-font="serif" data-scheme="light" style={{ background: 'var(--ui-bg)' }}>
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

## 设计变量

- [tokens.ts](tokens.ts) 导出 `typeScale`、`readingScale`、`spaceScale`、`radiusScale`、`densityScale`、`motionScale` 和 `colorRoles`，适合展示和导出。尺寸按 16px 根字号换算，字距使用 em，时间使用 ms。组件使用 rem 和相对行高，浏览器调整根字号时可以随之放大。
- [theme.css](theme.css) 提供可继承的主题变量。画布 `--ui-bg`、弱底 `--ui-surface` 和实色层 `--ui-raised` 独立配色。`--ui-panel` 和 `--ui-blur` 用于需要响应材质的表面。主操作使用 `--ui-accent` 和 `--ui-on-accent`。信息、成功、警告和错误使用独立的 OKLCH 配色。要导出解析后的颜色，可读取色块的 `getComputedStyle(el).backgroundColor`。
- [tokens.stylex.ts](tokens.stylex.ts) 向 StyleX 提供上述变量的引用，以及间距、圆角、层级和缓动常量。[base.ts](base.ts) 将它们组合成 `typography`、`field`、`control`、`choice`、`popover` 和 `feedback`。紧密嵌套的等距边缘按外圆角等于内圆角加内缩量处理。例如菜单使用 `radius.md` 包裹 `radius.sm` 的条目，间隔 `space.xs`。
- `Text` 的 `variant` 支持 12 档字号，从 `micro` 到 `hero`，另有 `label` 和 `code`。传入时优先于旧的 `size`。通读正文可用 `body`（15/22）或 `body-lg`（16/26），辅助信息可用 `secondary`（13/18）。标题语义仍由 h1 至 h6 表达。
- 大标题 `display-sm`、`display` 和 `hero` 默认使用所在区域的 `--ui-font`。在任意祖先设置 `--ui-font-display: var(--ui-font-serif)`，就能单独切换这三档字体，正文、普通标题和控件仍沿用各自的字族。StyleX 中可用 `font.displayFamily`。
- 密度作用于控件、菜单项和表格。小、中、大按钮按当前标准高度变化。触屏聚焦的输入框保留至少 16px 字号，避免输入时页面意外放大。

| 密度        | 标准控件最小高度 | 控件字号 | 按钮横向内边距 | 表格行高下限 |
| ----------- | ---------------: | -------: | -------------: | -----------: |
| compact     |               30 |       13 |             10 |           36 |
| default     |               36 |       14 |             14 |           46 |
| comfortable |               44 |       15 |             18 |           56 |

## 正文和数字

把 `lang` 标在实际的语言区域。中、日、韩文字使用自然字距，三个大标题档的行高为字号的 1.25 倍。嵌套的 `lang="en"` 可恢复英文标题字距。需要连续阅读时用 `data-ui-prose`，它只为容器及其直接子标题、段落和列表建立排版节奏。正文默认字号为 1rem。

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

这些函数从 `../ui` 导入。使用 Solid 2 的 getter 传递动态值，在事件处理函数中更新状态。

- `nextListIndex(key, current, count, options)` 处理方向键、Home、End、RTL、禁用项和循环。返回 `undefined` 时让浏览器继续处理原始按键。
- `createSelection({ items, key, value?, disabled?, onChange? })` 按稳定键跟踪单选项。读 `current()` 或 `index()`，使用 `select(item)` 和 `move(key, options?)` 发出变更。传入受控值时等待上层接受变更。无可用条目时返回 `undefined` 和索引 -1。
- `createOverlay(open, show, hide)` 管理挂载及退场，`createAnchored(open, trigger, close, focus?)` 为原生弹出层补充锚点和外部点击、焦点移出处理。返回的 `mounted` 用于 `Show`，`ref` 绑定到面板元素。
- `createSpring(target, options?)` 返回跟随数字目标的 getter。可选 `stiffness`、`damping`、`mass` 和 `precision`，都应为正有限数。传入可选的 `playbackRate: () => number` 调节速度，倍速必须是正有限数。中途改变目标或倍速时保留弹簧位置和速度，系统切换为减少动态效果时直接到达终点。用于视觉反馈时，键盘焦点和可访问性状态应始终跟随实际目标。

```tsx
import { createSignal } from 'solid-js'
import { Button, createSpring } from '../ui'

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

## 使用

从路由文件导入组件。颜色、间距等变量直接引用 `tokens.stylex`，方便 StyleX 在构建时提取。

```tsx
import * as stylex from '@stylexjs/stylex'
import { Badge, Button, Card, Field, Input } from '../ui'
import { space } from '../ui/tokens.stylex'

const styles = stylex.create({
  body: { display: 'grid', gap: space.md },
})

export function Profile() {
  return (
    <Card tone="raised" pad xstyle={styles.body}>
      <div>
        <Badge tone="accent">Profile</Badge>
      </div>
      <Field label="Display name" description="Visible to your team." required>
        {(attrs) => <Input {...attrs} name="name" autocomplete="name" />}
      </Field>
      <Button type="submit">Save</Button>
    </Card>
  )
}
```

- `Button` 默认 `type="button"`，提交时显式指定 `submit` 并放在表单内。可选 `primary / secondary / ghost` 和 `sm / md / lg`。
- `Input` 负责单行输入，标签和错误提示由使用方组合。使用 `aria-invalid="true"` 触发错误样式，用 `aria-describedby` 关联提示。
- `Card` 默认 `inset`，可选 `raised`。用 `pad` 开启内边距。
- `Text` 与 `Badge` 渲染为 span，标题、标签等语义由外层 HTML 提供。
- 原生元素封装保留对应的事件、ref 和可访问性属性。样式通过 `xstyle` 最后合并，支持数组与条件样式。父元素可使用 `data-scheme="dark"`，也兼容原有的 `stylex.attrs(darkTheme)`。

## 表单

- `Checkbox`、`Radio`、`Switch` 都使用原生 input。用 label 提供名称，用相同的 `name` 组合单选项。绑定 `checked` 时通过 `onChange` 同步信号。
- `Select` 接收原生 option 和 optgroup，`Textarea` 默认四行，可纵向调整高度。两者与 `Input` 共用焦点和错误样式。

## 交互

- `Tabs` 接收 `label` 和 `items`。每项有唯一的 `value`、可见的 `label` 和渲染函数 `panel`。默认选中第一项，也可以传 `value` 和 `onValueChange`。左右键循环切换，Home / End 跳到两端。默认挂载所有面板。传入 `lazy` 后仅在首次访问时挂载面板内容，之后保留表单状态。
- `Accordion` 用 `summary` 指定标题。同组使用相同的 `name`，每次只展开一项。各组使用不同的名称。标题用于切换，正文可选中复制。原生 CSS 控制展开与收起，开启减少动态效果后即时切换。
- `Dialog` 用 `open` 控制原生模态框，`title` 提供可访问名称。在 `onClose` 里把状态设回 false，同步 Esc 和关闭按钮操作。可用 `autofocus` 指定初始焦点。
- `Menu` 接收触发按钮的 `label` 和 `items`，每项包含 `label`、`onSelect` 和可选的 `disabled`。用 `{ group, items }` 分组，用 `{ label, items }` 创建子菜单。`shortcut` 指定当前菜单中的单字符快捷键，只在焦点所在的菜单层级生效。上下键移动，右方向键打开子菜单，左键或 Esc 返回上一级，Enter 执行。
- [ContextMenu](Menu.tsx) 与 `Menu` 共用 `label` 和 `items`。将目标内容放进子元素，右击、长按、聚焦后按 Shift+F10 或点旁边的更多按钮都可打开。传 `disabled` 或所有操作都不可用时禁止打开。
- `Tooltip` 在悬停或键盘聚焦时显示补充说明，按 Esc 隐藏。把回调提供的 id 绑定到触发元素的 `aria-describedby`。触屏用户需要的关键信息应直接可见。

```tsx
<Tooltip text="Restore the original name">
  {(id) => (
    <Button tone="secondary" aria-describedby={id} onClick={resetName}>
      Reset
    </Button>
  )}
</Tooltip>
```

`Tooltip` 和 `Popover` 通过 `showPopover({ source })` 把当前触发元素设为隐式锚点，由 CSS Anchor Positioning 处理跟随、翻转和视口边界。要求浏览器支持隐式锚点、`position-area`、`position-try-fallbacks` 和 `anchor-size()`，不提供 JS 定位回退。完整组合示例见 [预览页源码](../routes/playground.tsx)。

## 浮层的挂载和退场

`Dialog`、`Drawer`、`Popover`、`Combobox` 和 `Toast` 共用 [overlay.ts](overlay.ts)。打开时挂载内容，关闭时立即停用交互，等待透明度和变换过渡都结束再卸载。退场中重新打开会取消卸载。开启减少动态效果后直接关闭。

`Menu`、`ContextMenu`、`MultiSelect` 和 `DatePicker` 使用 UI SDK 管理弹出层、键盘导航与焦点。外观和进退场样式使用本地 [StyleX 规则](base.ts)。窄屏时子菜单沿纵向展开。

保持 `<Dialog open={open()} ...>` 本身挂载，让组件内部处理退场。需要跨次打开保留的草稿应放在父组件里。

当前主题变量和 `color-scheme` 在应用外壳上。原生 `showModal()` 和 `showPopover()` 可以在保留 DOM 祖先关系的同时进入浏览器顶层。如果以后需要用 Portal 把浮层挂到 `body`，应同步主题到挂载点，或在应用外壳内设置专用容器。

### iOS Safari 边缘取色

整页应用可像 [App.tsx](../App.tsx) 一样引入 [page-scrim.css](page-scrim.css)。在 `html` 上用 `--ui-page-base` 指定画布底色，给同色的吸顶栏加 `data-ui-page-edge`。在 iOS WebKit 上，首层 Dialog、Command 和 Drawer 打开时由 `html::after` 覆盖整页，并同步状态栏取色。原生 `showModal()` 继续管理焦点和背景交互，嵌套弹窗保留自己的原生遮罩。

这份样式需要根元素随文档内容撑高，且 `html::after` 可用。若宿主已占用该伪元素，或使用固定高度的根元素和自定义滚动容器，可以只引入 `theme.css`，沿用原生遮罩。

检查时用 iPhone Safari 打开组件目录，滚动后分别打开、关闭弹窗、命令面板和带输入框的抽屉。确认上下栏没有白带，关闭后恢复页面底色和原滚动位置。桌面 WebKit 测试只覆盖页面行为，浏览器工具栏需要在移动端单独检查。

## 反馈和数据

在 [Showcase](../examples/Showcase.tsx) 查看小例子，在 [Projects](../routes/projects.tsx) 查看带表单的组合用法。

- `Avatar` 接收 `name` 和可选的 `src`。加载失败时显示姓名首字母，紧邻可见姓名时传 `decorative`。
- `Separator` 默认水平排列。传 `vertical` 切换方向，纯装饰分隔线传 `decorative`。
- `Spinner` 单独使用时提供 `label`，旁边有加载文字时省略。`Skeleton` 支持 `round`，在外层内容区标注 `aria-busy`。
- `Alert` 有 info、success、warning 和 danger 四种颜色。默认是静态说明，动态通知可用 `role="status"`，紧急错误可用 `role="alert"`。
- 在页面组件内调用 `const toaster = createToaster()`，保持 `<Toast toaster={toaster} />` 挂载。调用 `toaster.show('Saved')` 显示最新一条消息，默认 4 秒后消失，悬停或聚焦时暂停计时，两者都结束后从剩余时长继续。第二个参数传 0 可保留至手动关闭。
- `Slider` 使用原生 range，读 `event.currentTarget.valueAsNumber`。`Progress` 要求 `label` 和数值 `value`，默认范围 0 到 100。
- `Table` 使用原生表格，传 `label`、`rows` 和 `columns`。列用唯一的 `label`、`cell(row)` 和可选的 `compare(a,b)` 定义，排序不会改动上游数组。金额或数量列可设 `numeric: true`，列标题和数值会按末端对齐，排序箭头留在标题前方。比较原始值，再在 `cell` 中做格式化。可用 `empty` 替换空状态。

## 选择和浮层

- 简单表单使用原生 `Select`。可搜索的单选用 `Combobox`，传 `label`、`options`、`value` 和 `onValueChange`。每项包括唯一的 value、label 和可选的 hint。方向键导航，Enter 确认，Esc 放弃搜索。传 `name` 时表单提交选中值。
- [MultiSelect](MultiSelect.tsx) 使用与 `Combobox` 相同的选项结构。传入唯一值组成的 `value` 数组，在 `onValueChange` 里接收更新后的数组。输入可搜索，Enter 切换选择，输入为空时 Backspace 移除最后一项。达到 `maxSelected` 后仍可移除。传 `name` 后用 `FormData.getAll(name)` 读取多个同名字段。
- [DatePicker](DatePicker.tsx) 首次打开时加载 [日历](DatePickerCalendar.tsx)，加载期间按 Esc 取消打开。表单值使用 YYYY-MM-DD 字符串，可传 `min`、`max` 和 `name`。清除返回空串。方向键移动一天或一周，Home / End 移到周首或周末，PageUp / PageDown 切换月份，加 Shift 切换年份。当前日历以周日为首列，月份为英文。
- `Popover` 的 `label` 命名按钮和面板。传入 `trigger` 自定义按钮内容，子元素也可用 `(close) => ...` 主动关闭。Esc 返回触发按钮，焦点移出或点击外部关闭。
- `Drawer` 与 `Dialog` 的受控接口相同，复用原生模态框和退场逻辑。
- [Command](Command.tsx) 保留原生 Dialog 和 StyleX 主题。首次打开时按需加载 [UI SDK 的命令列表](CommandContent.tsx)，加载期间可先输入。每项的 `value` 需要唯一，按 `label` 和 `hint` 的组合文本搜索。↑ / ↓ 循环高亮，Enter 执行，空结果时不会执行。Esc 先清空搜索词，搜索框为空时关闭。选择后先调用 `onClose()`，再调用 `onSelect(value)`。页面负责注册和清理快捷键，Projects 优先响应 ⌘K 或 Ctrl+K，笔记区使用 ⌘/ 或 Ctrl+/。
- [Resizable](Resizable.tsx) 接收 `first` 和 `second` 两块内容，`label` 为分隔条命名。默认左右排列，设 `orientation="vertical"` 改为上下排列。两块各至少占 20%，第一块初始占 40%。用 `minSize` 和 `defaultSize` 调整百分比，`onSizeChange` 返回第一块的百分比。可拖动或聚焦后按方向键调整，按住 Shift 加大步长。开启 `collapsible` 后用 Enter 折叠或还原第一块。

## UI SDK 依赖

[Command](CommandContent.tsx)、[DatePicker](DatePickerCalendar.tsx)、[Menu 与 ContextMenu](Menu.tsx)、[MultiSelect](MultiSelect.tsx) 和 [Resizable](Resizable.tsx) 封装了 UI SDK。使用方从 [组件入口](index.ts) 导入。首页按组件文件导入，命令列表和日历在首次使用时加载。

迁移到其他 Vite 项目时，同步安装项目锁定的 `@ui-sdk/solid` 和 `@ui-sdk/core`（均为 `0.1.0-beta.26`），并在 `optimizeDeps.exclude` 中加入 `@ui-sdk/core`，参见 [Vite 配置](../../vite.config.ts)。
