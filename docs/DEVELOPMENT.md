# 开发说明

## 运行环境

- Orca `>= 1.4.248`（`pluginApi: 1`）。
- 本项目是纯静态插件：不需要构建、打包或安装 npm 依赖；`vendor/` 已包含运行时所需的 Quill 与图标。
- 可选：Node.js（用于语法检查与生成示例配套文件）与 Orca CLI（用于校验、检查与安装）。

## 目录与模块职责

| 文件 | 职责 |
| --- | --- |
| `orca-plugin.json` | 插件清单：id、版本、执行方式、能力、贡献点（新建文件模板与自定义编辑器）。 |
| `editor.html` | 页面结构：单排工具栏、品牌气泡菜单、颜色弹层、查找栏、链接栏、编辑区、标注侧栏、页脚。 |
| `editor.css` | 圆润胶囊工具栏、色板、侧栏、深浅色主题变量 `light-dark()` 与窄面板响应式规则。 |
| `editor.js` | 主逻辑：Quill 初始化、格式与颜色、列表/首行缩进互斥、查找替换、批注、保存/载入/导出、快捷键与语言切换。 |
| `lang.js` | 简体中文与英文文案表；键列表与中英文数组一一对应。 |
| `model.js` | 换行规范化、文本差分、保留原换行的重写、批注位置移动、匹配位置、SHA-256 摘要、旧版批注校验。 |
| `rich.js` | 格式白名单 `clean()`、Delta ops → 格式范围 `spans()`、生成带样式的 Word OOXML 字节流 `richDocx()`。 |
| `docx.js` | 无依赖 ZIP 写入器 `storeZip()` 与简单 DOCX 生成器；限制约 64 MB。 |
| `annotations.js` | 旧式内嵌批注（`〖原文｜批注：…〗` / `【批注：…】`）的解析、移除与格式化工具。 |
| `script-blocks.js` | 按稿件结构识别标题、正文、提示行、素材与占位块，统计口播正文中文字数。 |
| `images/editor-icon.png` | 256×256 透明 PNG，由 Lucide Feather 图标栅格化，作为插件与标签页图标。 |
| `vendor/quill.js`、`vendor/quill.core.css` | Quill 2.0.3 本地副本（已为 Orca CSP 将 webpack 全局对象回退改为 `globalThis`）。 |
| `vendor/icons/` | Lucide Static 0.468.0 图标子集 + 三个同风格自绘图标与许可声明。 |
| `docs/` | 配套文件格式、开发说明与截图占位。 |
| `examples/` | 合成示例稿件与配套文件（不含任何真实用户内容）。 |

## 数据流

### 打开与初始化

1. 调用 `orca.document.session()` 获取当前文档会话对象（`value`、`readOnly`、`change()`、`flush()`、`onReplace` 回调）。
2. `body = lf(raw)` 统一为 `\n` 换行；`q.setContents([{insert: body + '\n'}], 'silent')` 载入 Quill，并清空历史。
3. 只读文档会禁用编辑与格式按钮。
4. 自动换行偏好先读取本地缓存（`localStorage` 键 `jianmo:wordWrap`），再异步读取插件存储 `wordWrap` 并同步；用户切换后写入两处。
5. 界面语言根据 `window.orca?.locale`（或 `navigator.language`）选择 `zh` / `en`。

### 编辑与格式

- Quill 仅注册以下格式：`bold`、`italic`、`strike`、`size`、`link`、`list`、`firstline`、`color`、`background`；不开放图片、视频、表格、标题、引用等格式。
- `FirstLine` 是作用于块级元素的 `text-indent` 样式属性，白名单仅为 `2em`。
- 文字颜色与背景颜色使用 Quill 的 `attributors/style/color|background`，并由配色表与原生 `<input type="color">` 提供取值。
- 文本变化时：`delta(body, next)` 计算差异 → `moveNotes()` 移动批注 → `rewrite(raw, next, diff)` 在保留原文件换行风格的前提下更新原始字符串 → `doc.change(raw)` 通知 Orca 更新内存中的文档。粘贴事件被拦截为纯文本插入。
- `meta` 标记是否存在格式/批注类改动；有则页脚显示未保存提示，并在 `Ctrl/Cmd+S` 时触发配套文件保存。

### 保存

- `Ctrl/Cmd+S`（`fullSave`）：调用 `doc.flush()` 保存原 TXT；若 `dirty`，再调用 `saveSidecar()`，通过 `orca.files.saveAs()` 保存 `.jianmo.json`。保存过程中若版本再次变化，会保留未保存状态。
- 软盘主按钮只调用 `saveSidecar()`。
- `.jianmo.json` 内容为 `{format:'jianmo/1', digest, ranges, notes}`；`digest` 为 `body` 的 SHA-256；`ranges` 来自 `spans(q.getContents().ops)`。
- 取消保存或保存失败不会清除未保存标记。

### 载入配套文件

- 「打开…」要求当前没有未保存的格式/批注（`dirty === false`），否则提示先保存。
- 读取文件文本（上限 32 MB）→ `JSON.parse` → 校验 `format` 与 `digest` → 校验 `notes`（旧格式 `orca-txt-notes/1` 只取批注）→ 校验 `ranges` 边界与属性白名单 → 通过 `q.setContents(ops, 'silent')` 恢复格式。
- 载入成功会清空撤销历史、重置版本并清除未保存标记。

### Word 导出

- `richDocx(q.getContents().ops)`：遍历 ops 与字符，跳过批注引文部分（旧式内嵌批注标记不进入 Word），按段落与 run 生成 `word/document.xml` 与 `word/numbering.xml`，链接写入 `word/_rels/document.xml.rels` 外部关系，最后用 `storeZip()` 打成 `.docx`。
- 字符格式映射：`bold` → `<w:b/>`，`italic` → `<w:i/>`，`strike` → `<w:strike/>`，`color` → `<w:color w:val="RRGGBB"/>`，`background` → `<w:shd w:fill="RRGGBB"/>`，`size` → `<w:sz>`（半磅），`link` → `<w:hyperlink>` + `<w:u/>`；段落级映射：`list` → `<w:numPr>`，`firstline` → `<w:ind w:firstLine="…" w:firstLineChars="200"/>`。
- 输入若包含 XML 1.0 不允许的控制字符，会抛出 `invalid` 并提示失败；打包体积上限约 64 MB。

### 字数统计

`script-blocks.js` 的 `countSpokenStats(body).spokenCjk` 只统计「正文」行中的中文字符：通过 `classifyScriptLines()` 区分页眉/页脚元信息、章节标题、提示行（`[...]`、`【画面…】`、`画面：` 等）、素材/占位块，并移除内嵌批注、行内提示与括号说明。该统计面向中文口播稿与分镜稿，不统计英文、数字和标点。

## 内容安全与约束

- `editor.html` 只加载本地资源；不使用 CDN、远程字体、iframe 或内联脚本。
- 所有用户正文在写入 DOM 前通过 `textContent` 或 Quill 的安全节点渲染；Word OOXML 生成时对 `& < > "` 做实体转义。
- 链接只接受 `http`、`https`、`mailto`，载入时与输入时都会校验。
- 载入的 `.jianmo.json` 在应用到编辑器前会校验类型、长度、范围与属性白名单；不要绕过 `clean()` 直接向 Quill 应用外部属性。
- 清单保持最小权限：`sandboxed-ui` + `storage:own`；不要新增网络请求或非插件存储能力。

## 校验与检查

在仓库根目录执行：

```bash
# 插件清单与文件校验（离线）
orca plugin validate .

# 查看权限、贡献点与内容哈希
orca plugin inspect .

# 可选：检查 JS 模块语法
node --check editor.js
node --check lang.js
node --check model.js
node --check rich.js
node --check docx.js
node --check annotations.js
node --check script-blocks.js
```

如使用开发模式加载（不安装到正式插件目录）：

```bash
orca plugin dev load .
orca plugin dev reload
orca plugin logs local.clean-txt-reader
```

插件键名请以 `orca plugin list` 实际输出为准。

## 手工回归清单

修改后建议至少验证：

1. 打开 `.txt` 与新建「新稿」，确认中英文界面、工具栏单排布局与窄面板滚动正常。
2. 字号、加粗、斜体、删除线、字体颜色、背景颜色、清除格式、链接（含非法协议拒绝）生效且可撤销/重做。
3. 列表与首行缩进互斥；自动换行切换后重开编辑器偏好保持。
4. 查找/替换（单次与全部）行为正确，`Ctrl/Cmd+F`、`Ctrl/Cmd+H` 定位正确。
5. 划词标注新增/定位/删除，正文修改后批注位置移动、引文被改后显示「原文已变」；侧栏收起/展开不影响标注模式。
6. `Ctrl/Cmd+S`：仅正文修改时只保存 TXT；有格式/批注待保存时同时保存 `.jianmo.json`；取消后未保存提示保留。
7. 重开 TXT 后通过「打开…」载入 `.jianmo.json`，摘要不匹配时拒绝；`examples/` 示例可正常恢复。
8. 导出 Word 包含字号、颜色、背景、列表、首行缩进与链接，且不含批注；导出纯文本不含格式标记。
9. 只读文档不可编辑，格式按钮禁用。
10. 控制台无报错，无网络请求。

## 兼容性注意事项

- 当前显示名为中文「笺墨」、英文「Orca Jianmo」，公开仓库为 `suyn231-sudo/orca-jianmo`。修改显示名时，需要同步更新 `orca-plugin.json`（`name` 与 `contributes` 中面向用户的标题）、`editor.html` 的 `<title>`、`lang.js` 中的品牌名、README 与 LICENSE 等文档；但**不要修改**插件 `id`（`clean-txt-reader`，修改会被 Orca 视为另一个插件）、`.jianmo.json`、`jianmo/1`、`orca-txt-notes/1`、`jianmo:wordWrap`。这些是数据兼容标识，与显示名解耦。
- 修改后重新运行 `orca plugin validate .` 与 `orca plugin inspect .`，并确认稿件、配套文件、截图中的真实内容与本地路径未进入仓库。
