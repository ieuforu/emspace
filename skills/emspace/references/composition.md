# 根据任务组合组件

先看用户能否直接完成任务。少量字段和提交后的结果可以共用一个页面。只有需要临时离开当前操作时才增加一层浮层。

## 值如何产生

| 选择意图                         | 组件与理由                                                                    |
| -------------------------------- | ----------------------------------------------------------------------------- |
| 互斥选项短且值得并排比较         | Radio 配同名 name，放进有 legend 的 fieldset。每项提供可点击的 label。        |
| 普通单选，空间有限               | Select 接收原生 option 子节点，保留系统选择器。                               |
| 输入关键词以查找一个已有值       | Combobox。将键入的查询与已提交的值区分开。                                    |
| 搜索并保留多个值                 | MultiSelect。传唯一值数组，展示标签。有限额时用 maxSelected，已选项仍可删除。 |
| 多个独立选项一目了然，随表单确认 | Checkbox。立即改变设置时考虑 Switch。两者都需要关联文字标签。                 |
| 在几个短选项中选择一个值         | SegmentedControl。需要换行或逐项说明时选 Radio。                              |
| 自行输入一组关键词               | TagInput。支持批量粘贴与去重，固定选项用 MultiSelect。                        |
| 日期或起止范围                   | DatePicker 选一天，DateRangePicker 选起止日期。用 YYYY-MM-DD 保留当地日历日。   |
| 切换同一上下文的内容面板         | Tabs。改变表单值时优先用表单控件。                                            |

Combobox、MultiSelect 和 Command 的选项设 `disabled: true` 可保留可见但不可选的条目。方向键跳过这些条目，点击或按 Enter 都不能选中。要禁用整个控件，把 `disabled` 传给 Combobox。

## 让字段在窄屏仍然完整

Field 负责标签、说明、错误和状态绑定。把回调给出的属性整体传给控件，保持节点稳定。Combobox、MultiSelect 等另需自己的 label，与可见名称一致。计数或单位可以放到 Field.detail。必填的复合选择器需要按选中值校验，别只判断搜索框里有没有文字。

为可伸缩列留出收缩空间，如 `minmax(0, 1fr)` 和 `min-inline-size: 0`。短选项并排，放不下时按阅读顺序换行。让多选框自己排列标签、输入区和箭头，避免给它固定单行高度。对齐两列字段时，检查一侧出现错误说明之后控件是否仍对齐。

## 行动层级

按当前任务选出最需要推进的动作。正文跳转用 TextLink，按钮式跳转用 ButtonLink，提交或改变状态用 Button。两者都支持 block 占满容器。Button 默认 primary，替代动作可用 secondary 或 outline，重复出现的行操作或工具栏可用 ghost。多个次要命令可以收进 Menu。高频且易辨认的操作才考虑 IconButton，提供 label。相邻 Tooltip 用 TooltipGroup 共享首次悬停延迟。

没有匹配项时用 EmptyMessage 说明原因，提供清空筛选等操作。列表内容需要横向比较时再用 Table。只有几项成组信息时，语义列表常能更好容纳长文本。状态可用 Badge 辅助扫读，保留能独立传达含义的文字。Badge 与标题靠行首对齐时用 align="text"，ghost 操作用 opticallyAlign="start"，给伸出的内边距留空间。
