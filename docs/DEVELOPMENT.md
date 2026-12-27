# 开发说明

## 运行环境

- Orca `>= 1.4.248`（`pluginApi: 1`）。
- 本项目是纯静态插件：不需要构建、打包或安装 npm 依赖；`vendor/` 已包含运行时所需的 Quill 与图标。
- 可选：Node.js（用于语法检查与生成示例稿件/数据）与 Orca CLI（用于校验、检查与安装）。

## 目录与模块职责

| 文件 | 职责 |
| --- | --- |
| `orca-plugin.json` | 插件清单：id、版本、执行方式、能力、贡献点（新建文件模板与 `.jianmo.txt` / `.script.txt` / `.txt` 自定义编辑器）。 |
| `editor.html` | 页面结构：单排工具栏、品牌气泡菜单（导出笺墨副本/打开…/另存为）、颜色弹层、查找栏、链接栏、编辑区、标注侧栏、页脚（单文件标识、双字数、更新配套文件按钮、状态）。 |
| `editor.css` | 圆润胶囊工具栏、色板、侧栏、深浅色主题变量 `light-dark()`、行内批注高亮/徽章层与窄面板响应式规则。 |
| `editor.js` | 主逻辑：Quill 初始化、格式与颜色、列表/首行缩进互斥、查找替换、批注与行内批注层、传统 TXT 保存/载入、单文件本机保存/恢复与冲突锁定、导出入口、快捷键与语言切换。 |
| `lang.js` | 简体中文与英文文案表；键列表与中英文数组一一对应。 |
| `model.js` | 换行规范化、文本差分、保留原换行的重写、批注位置移动、匹配位置、SHA-256 摘要、旧版批注校验。 |
| `manuscript.js` | `.jianmo.txt`（`jianmo/2`）单文件打包 `pack()`、解码与校验 `decode()`、按版本头识别 `isManuscript()`；FNV-1a 风格 `check`。 |
| `note-layer.js` | 行内批注层：CSS Custom Highlight API 绘制蓝色引文高亮，独立按钮层绘制绿色可点击徽章；不修改 Quill 可编辑子树。 |
| `rich.js` | 格式白名单 `clean()`、Delta ops → 格式范围 `spans()`、生成带样式的 Word OOXML 字节流 `richDocx()`。 |
| `docx.js` | 无依赖 ZIP 写入器 `storeZip()` 与简单 DOCX 生成器；限制约 64 MB。 |
| `annotations.js` | 旧式内嵌批注（`〖原文｜批注：…〗` / `【批注：…】`）的解析、移除与格式化工具。 |
| `script-blocks.js` | 按稿件结构识别标题、正文、提示行、素材与占位块，统计全文字数 `totalCjk` 与口播正文汉字数 `spokenCjk`。 |
| `images/editor-icon.png` | 256×256 透明 PNG，由 Lucide Feather 图标栅格化，作为插件与标签页图标（已去除元数据块）。 |
| `vendor/quill.js`、`vendor/quill.core.css` | Quill 2.0.3 本地副本（已为 Orca CSP 将 webpack 全局对象回退改为 `globalThis`）。 |
| `vendor/icons/` | Lucide Static 0.468.0 图标子集 + 三个同风格自绘图标与许可声明。 |
| `docs/` | 稿件格式、开发说明与截图占位。 |
| `examples/` | 合成示例：传统 `sample.txt` + `sample.jianmo.json` 与单文件 `sample.jianmo.txt`（不含任何真实用户内容）。 |

## 数据流

### 打开与初始化

1. 调用 `orca.document.session()` 获取当前文档会话对象（`value`、`readOnly`、`change()`、`flush()`、`onReplace` 回调）。
2. 自动换行偏好先读取本地缓存（`localStorage` 键 `jianmo:wordWrap`），再异步读取插件存储 `wordWrap` 并同步；用户切换后写入两处。
3. 界面语言根据 `window.orca?.locale`（或 `navigator.language`）选择 `zh` / `en`。
4. 根据 `doc.value` 是否以 `【笺墨稿｜jianmo/` 开头分流：
   - **单文件模式**（`isManuscript(raw)`）：调用 `restoreLocal(raw)`，用 `draft.<sha256(lf(raw))>` 读取插件存储中的 `{file, revision}`；存在记录则 `openSingle(record.file)` 并提示「已恢复本机修改」，否则 `openSingle(raw)`。`openSingle()` 通过 `decode()` 解码正文、格式范围与批注，显示「笺墨单文件」标识并隐藏「打开…」入口。
   - **传统 TXT 模式**：`body = lf(raw)`，`q.setContents([{insert: body + '\n'}], 'silent')` 载入 Quill，并清空历史。
5. 只读文档会锁定编辑、保存与批注（单文件提示「只读」；传统模式禁用格式与编辑）；单文件解码失败会锁定为「单文件校验失败，仅供查看」。

### 编辑与格式

- Quill 仅注册以下格式：`bold`、`italic`、`strike`、`size`、`link`、`list`、`firstline`、`color`、`background`；不开放图片、视频、表格、标题、引用等格式。
- `FirstLine` 是作用于块级元素的 `text-indent` 样式属性，白名单仅为 `2em`。
- 文字颜色与背景颜色使用 Quill 的 `attributors/style/color|background`，并由配色表与原生 `<input type="color">` 提供取值。
- 粘贴事件被拦截为纯文本插入。
- **单文件模式**：任意正文、格式或批注改动进入 `setDirty()`，安排 180ms 防抖自动保存 `fullSave()`；不调用 `doc.change()`，不回写源文档。
- **传统 TXT 模式**：
  - 文本变化时：`delta(body, next)` 计算差异 → `moveNotes()` 移动批注 → `rewrite(raw, next, diff)` 在保留原文件换行风格的前提下更新原始字符串 → `doc.change(raw)` 通知 Orca 更新内存中的文档。
  - `meta` 标记是否存在格式/批注；仅样式变化时 `setDirty()`。仅正文变化时若已有 `meta`/批注，则 `stale = body !== savedBody || markSnapshot() !== savedMarks`，页脚出现「更新配套文件」按钮。
- **批注位置**：单文件模式用 Quill Delta 的 `d.transformPosition(start, false)` / `transformPosition(start + quote.length, true)` 跟踪实际编辑；引文改动即置 `start = null`。传统模式用 `moveNotes()`。

### 保存

- **单文件模式**（`fullSave()` → `saveLocal()`）：
  - 若 `dirty` 且未锁定，读取存储中旧记录，核对 `revision` 与内存 `localRevision` 及键未变；不匹配则 `lock('conflict')`。
  - 生成新 UUID `revision`，`orca.storage.set(key, {file: pack(body, spans, notes), revision})`，回读并校验 `revision` 与 `file` 完全一致。
  - 成功后更新 `localRevision`、`rememberMarks()`，提示「已保存至本机」；若版本已变化则等待下一次保存。
  - 触发方式：自动保存定时器、右上角保存按钮、`Ctrl/Cmd+S`、Orca `editor.flush` 事件。
- **传统 TXT 模式**（`fullSave(sync)`）：
  - 保存按钮与 `Ctrl/Cmd+S` 统一调用 `fullSave()`：先 `doc.flush()` 保存原 TXT。
  - 仅正文改动且 `markSnapshot() === savedMarks` 时不弹配套文件框，清除 `dirty` 并按 `stale` 显示「正文已保存，配套文件待更新」。
  - 若 `dirty`（有未保存格式/批注）或 `sync && stale`（点击页脚「更新配套文件」），调用 `saveSidecar()`，通过 `orca.files.saveAs()` 保存 `.jianmo.json`。
  - `.jianmo.json` 内容为 `{format:'jianmo/1', digest, ranges, notes}`；`digest` 为 `body` 的 SHA-256；`ranges` 来自 `spans(q.getContents().ops)`。
  - 取消保存或保存失败不会清除未保存标记；单文件冲突/只读/校验失败时禁止写入。
- **导出**：
  - 「导出笺墨副本」（`copyDraft`）：`save(t('brand') + '.jianmo.txt', 'text/plain', currentFile())`，`currentFile()` 为 `pack(body, spans(q.getContents().ops), notes)`；传统 TXT 与单文件模式均可用。
  - 「纯文本」：保存 `raw`（单文件模式为解码后的 `body`；传统模式为原 TXT 文本），不包含版本头、尾注、格式或批注。
  - 「Word 文档」：`richDocx(q.getContents().ops)`；批注与旧式内嵌批注标记不进入 Word。

### 载入配套文件（传统模式）

- 「打开…」要求当前没有未保存的格式/批注（`dirty === false`），否则提示先保存；单文件模式不显示该入口。
- 读取文件文本（上限 32 MB）→ `JSON.parse` → 校验 `format` 与 `digest` → 校验 `notes`（旧格式 `orca-txt-notes/1` 只取批注）→ 校验 `ranges` 边界与属性白名单 → 通过 `q.setContents(ops, 'silent')` 恢复格式，`rememberMarks()`。
- 载入成功会清空撤销历史、重置版本并清除未保存/过期状态。

### 行内批注层（`note-layer.js`）

- 在 Quill 容器上叠加 `.note-clip` 绝对定位层；用 CSS Custom Highlight API（`CSS.highlights.set('jianmo-note', highlight)`）为有效批注引文绘制浅蓝背景与下划线；`editor.css` 中 `::highlight(jianmo-note)` 适配深浅色主题。
- 每条有效批注生成一个绿色 `<button>` 徽章，文本为 `批注#N：` + 批注内容；点击调用 `editNote(note)` 打开右侧标注栏编辑并「更新批注」。
- 徽章优先紧跟引文末尾（空间足够且引文在行末）；否则放在该段下方，通过临时样式表为段落预留 `margin-bottom`，不遮挡正文、不修改 Quill 可编辑 DOM。
- 使用 `ResizeObserver`、`window.resize`、`document.fonts.loadingdone` 与滚动事件重排/同步偏移。
- 隐藏标注侧栏只隐藏右侧卡片，不影响高亮与徽章；标注模式状态不变。
- 旧式内嵌批注（`〖…｜批注：…〗` / `【批注：…】`）仍由 `annotations.js` 解析为只读卡片，不进入 `note-layer`。

### Word 导出

- `richDocx(q.getContents().ops)`：遍历 ops 与字符，跳过旧式内嵌批注标记，按段落与 run 生成 `word/document.xml` 与 `word/numbering.xml`，链接写入 `word/_rels/document.xml.rels` 外部关系，最后用 `storeZip()` 打成 `.docx`。
- 字符格式映射：`bold` → `<w:b/>`，`italic` → `<w:i/>`，`strike` → `<w:strike/>`，`color` → `<w:color w:val="RRGGBB"/>`，`background` → `<w:shd w:fill="RRGGBB"/>`，`size` → `<w:sz>`（半磅），`link` → `<w:hyperlink>` + `<w:u/>`；段落级映射：`list` → `<w:numPr>`，`firstline` → `<w:ind w:firstLine="…" w:firstLineChars="200"/>`。
- 审稿批注（`notes`）不进入 Word；单文件版本头与尾部 JSON 也不进入 Word。
- 输入若包含 XML 1.0 不允许的控制字符，会抛出 `invalid` 并提示失败；打包体积上限约 64 MB。

### 双字数统计

`script-blocks.js` 的 `countSpokenStats(body)` 返回：

- `totalCjk`：先移除旧式内嵌批注标记，再统计全部中文字符（包含标题、章节、提示行与括号说明）；显示为「全文字数 / Total CJK」。
- `spokenCjk`：通过 `classifyScriptLines()` 区分页眉/页脚元信息、章节标题、提示行（`[...]`、`【画面…】`、`画面：` 等）、素材/占位块，只统计正文行，并移除内嵌批注、行内提示与括号说明；显示为「口播稿字数 / Spoken CJK」。

两者均只统计中文字符（`[\u4e00-\u9fff]`），不统计英文、数字与标点。

## 内容安全与约束

- `editor.html` 只加载本地资源；不使用 CDN、远程字体、iframe 或内联脚本。
- 所有用户正文在写入 DOM 前通过 `textContent` 或 Quill 的安全节点渲染；Word OOXML 生成时对 `& < > "` 做实体转义。
- 链接只接受 `http`、`https`、`mailto`，载入时与输入时都会校验。
- 载入的 `.jianmo.json` 与 `.jianmo.txt` 在应用到编辑器前都会校验结构、长度、范围与属性白名单；不要绕过 `clean()` 直接向 Quill 应用外部属性。
- 单文件 `check` 仅为误改/损坏检测，不是签名或认证；不要把它当作完整性安全边界。
- 清单保持最小权限：`sandboxed-ui` + `storage:own`；`storage:own` 仅用于 `wordWrap` 与 `draft.<sha256>` 本机恢复记录；不要新增网络请求或非插件存储能力。

## 校验与检查

在仓库根目录执行：

```bash
# 插件清单与文件校验（离线）
orca plugin validate .

# 查看权限、贡献点与内容哈希
orca plugin inspect .

# 静态检查自定义编辑器（不连接 Orca 应用）
orca plugin check .

# 可选：检查 JS 模块语法
node --check editor.js
node --check lang.js
node --check model.js
node --check manuscript.js
node --check note-layer.js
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

1. 打开传统 `.txt`、新建「新稿」与打开 `examples/sample.jianmo.txt`，确认中英文界面、工具栏单排布局与窄面板滚动正常。
2. 字号、加粗、斜体、删除线、字体颜色、背景高亮、清除格式、链接（含非法协议拒绝）生效且可撤销/重做。
3. 列表与首行缩进互斥；自动换行切换后重开编辑器偏好保持。
4. 查找/替换（单次与全部）行为正确，`Ctrl/Cmd+F`、`Ctrl/Cmd+H` 定位正确。
5. 划词标注新增/修改/定位/删除；蓝色引文高亮与绿色徽章位置正确；点击徽章可编辑并「更新批注」；正文修改后批注位置移动、引文被改后显示「原文已变」；侧栏收起/展开不影响标注模式与徽章。
6. 页脚同时显示全文字数与口播稿字数；`examples/sample.jianmo.txt` 应显示 `全文字数 87｜口播稿字数 62`（仅中文字符；如示例改动请同步核对）。
7. 单文件：修改后自动保存并显示「已保存至本机」；关闭重开同一文件显示「已恢复本机修改」；保存按钮、`Ctrl/Cmd+S` 也可触发；只读文件锁定；校验失败/外部冲突时锁定且不覆盖。
8. 传统 TXT：仅正文修改时 `Ctrl/Cmd+S` 只保存 TXT；有未保存格式/批注时同时提示保存 `.jianmo.json`；取消后未保存提示保留；已载入配套后只改正文，页脚出现「更新配套文件」，点击后可保存新摘要并成功重开。
9. 导出：Word 包含字号、颜色、背景高亮、列表、首行缩进与链接，且不含批注与单文件尾注；纯文本不含版本头、数据尾注、格式与批注；「导出笺墨副本」生成可再次打开并恢复格式/批注的 `.jianmo.txt`。
10. 旧式内嵌批注只读卡片仍显示；只读文档不可编辑；控制台无报错，无网络请求。

## 兼容性注意事项

- 当前显示名为中文「笺墨」、英文「Orca Jianmo」，公开仓库为 `bysuyn/orca-jianmo`。修改显示名时，需要同步更新 `orca-plugin.json`（`name` 与 `contributes` 中面向用户的标题）、`editor.html` 的 `<title>`、`lang.js` 中的品牌名、README、CHANGELOG 与 LICENSE 等文档；但**不要修改**插件 `id`（`clean-txt-reader`，修改会被 Orca 视为另一个插件）、`.jianmo.json`、`.jianmo.txt`、`jianmo/1`、`jianmo/2`、`orca-txt-notes/1`、`jianmo:wordWrap`、`draft.<sha256>` 与本机存储记录字段。这些是数据兼容标识，与显示名解耦。
- 修改后重新运行 `orca plugin validate .`、`orca plugin inspect .` 与 `orca plugin check .`，并确认稿件、单文件稿件、截图中的真实内容与本地路径未进入仓库。
