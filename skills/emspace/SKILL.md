---
name: emspace
description: Build or refine Solid 2 product interfaces with the emspace component library (分寸). Use for component choice, forms, overlays, theming and interaction checks in an Emspace app, or when the user asks to adopt Emspace.
---

# Emspace · 分寸

先看宿主页面如何组织主题、状态和请求。沿用项目的语言、导航和数据流。先确定用户要完成的动作，再决定需要哪些组件。简单的阅读页可以只有语义 HTML 和排版。

## 按需查阅

- 接入、主题继承、字号或间距见 [基础与主题](references/foundations.md)。
- 选择控件、安排表单和工具栏、处理窄屏见 [组合](references/composition.md)。
- 提交、反馈、浮层和焦点恢复见 [交互](references/interaction.md)。
- 校验、键盘或适配问题见 [无障碍与验收](references/accessibility.md)。

优先从 `emspace` 导入公开组件，在入口引入一次 `emspace/styles.css`。Solid 2 的 JSX 读取信号值，如 `value={value()}`。回调按组件类型传递，原生事件用 `event.currentTarget`。不要照搬 React 或 Solid 1 的 API。

## 查一个组件

新项目按离线包 `references/catalog.md` 中的完整版本号安装 `emspace`。已有项目先核对安装版本。按需打开 `references/components/组件名.md`，例如 `references/components/MultiSelect.md`，查看用法、关键属性和可运行示例。

源码版直接在 `apps/docs/src/catalog` 搜索组件名和 `组件名: demo(`，从 `packages/ui/src/index.ts` 跟到实现。独立应用以当前安装包的 `node_modules/emspace/dist/types/index.d.ts` 及其重导出为准。示例版本与安装版不一致时，保留设计意图，按本地类型调整调用。

如果本地运行了 Emspace Studio，可在 `/patterns` 查组合，在 `/craft#cr-wrap`、`/craft#cr-loading`、`/craft#cr-focus` 对照换行、加载和焦点行为。

交付前走一遍实际操作，检查用户能否从错误或中断中恢复。说明已验证的路径与限制。
