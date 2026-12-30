# 按需渲染 Markdown

这是一份接入建议。Emspace 和 Mint 目前都不提供 `Markdown` 组件。只有需要展示文档、评论或对话的页面才加载解析器。参考 [Apps SDK UI 的实现](https://github.com/openai/apps-sdk-ui/blob/0f00143c7a639906f1621fe58e1b6be7b5bea46d/src/components/Markdown/Markdown.tsx)，把行内代码、代码块和正文链接分开处理，公式和表格按内容需求启用。

## 接入位置

- **Emspace · Solid 2** 在应用中用 [`fromMarkdown`](https://github.com/syntax-tree/mdast-util-from-markdown#use) 把原文解析为语法树，按节点类型生成 JSX。将 `code` 映射为 `<CodeBlock language={node.lang ?? undefined}>{node.value}</CodeBlock>`，`inlineCode` 使用原生 `<code>`。链接节点先检查 `node.url`，再把通过检查的地址交给 `TextLink`。
- **Mint · React** 在功能目录里使用 [`react-markdown`](https://github.com/remarkjs/react-markdown#options)，开启 `skipHtml`。用 `components.pre` 从子节点 `code` 提取文本和 `language-*` 类名，渲染整个 `CodeBlock`。保留行内 `code` 的默认行为。在 `components.a` 中检查 `href`，通过后渲染 `TextLink`。

## 链接与降级

对用户输入，可以先只允许站内 HTTPS 链接。用应用提供的页面地址作为基准，服务端和浏览器使用同一地址。将校验后的绝对地址传给 `TextLink`，地址为空时只显示链接文字。

```ts
function localHref(raw: string | undefined, page: URL) {
  if (!raw?.trim()) return
  try {
    const url = new URL(raw, page)
    if (url.protocol === 'https:' && url.origin === page.origin && !url.username && !url.password)
      return url.href
  } catch {
    return
  }
}
```

跳过原始 HTML 节点，默认只显示图片的替代文字。解析器加载失败时，用 JSX 文本插值显示可复制的原文。高亮失败时保留 [CodeBlock](../packages/ui/src/CodeBlock.tsx) 内的纯文本。

## 验收样例

````md
查看 [示例](?component=CodeBlock)，运行 `pnpm dev`。
对照 [外站](//example.org) 和 [无效链接](<javascript:void(0)>)。

```ts
const title = '<strong>原文</strong>'
```
````

在文档站的组件页试读。Tab 应只停在“示例”和代码块的交互控件上。行内命令保持在句中，复制代码只得到源码，尖括号保留为文字。再阻断解析器加载，确认仍能读到整段 Markdown。
