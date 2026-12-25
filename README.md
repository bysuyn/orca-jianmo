# 笺墨 · Orca Jianmo

> 在 Orca 中使用的本地纯文本（TXT）写稿、排版与审稿标注编辑器。界面中文为主，随 Orca 语言在简体中文与英文之间切换。

- 当前版本：`1.8.9`
- 仓库：<https://github.com/bysuyn/orca-jianmo>
- 作者：Suyn
- 运行环境：Orca `>= 1.4.248`（`pluginApi: 1`）
- 执行方式：`sandboxed-ui`（沙箱 UI）
- 申请权限：仅 `storage:own`
- 许可证：MIT（详见 [LICENSE](./LICENSE)）

> 截图占位：编辑器主界面、标注侧栏与 logo 菜单截图待补充，说明见 [`docs/screenshots/README.md`](./docs/screenshots/README.md)。

## 项目简介

笺墨（Orca Jianmo）是一个面向中文写稿场景的轻量 TXT 编辑器插件：正文始终保存为普通 `.txt` 原文，排版样式、颜色、链接与审稿批注另存为同名配套文件 `.jianmo.json`。它不会把星号、HTML 标签或编号符号写进原稿，也不会把批注混进导出的 Word 文档。

编辑器采用单排圆润工具栏和青绿配色，支持 `10/12/14/16/18/24/32 pt` 字号、加粗、斜体、删除线、文字颜色、背景颜色、链接、清除格式、项目符号、编号列表、首行缩进、自动换行、查找替换、划词标注与标注侧栏；可另存为 Word（`.docx`）或纯文本（`.txt`）。所有依赖均随仓库本地提供，运行时不访问网络。

## 功能特性

| 功能 | 说明 |
| --- | --- |
| 单排圆润工具栏 | 按钮分组为圆角胶囊；窄面板下工具栏可横向滚动，不换行。左上角品牌按钮点开圆角下拉菜单，包含「打开…」与「另存为」→ Word / 纯文本。 |
| TXT 编辑 | 注册为 `.txt` 与 `.script.txt` 的编辑器，并提供「笺墨新稿 / New draft」新建入口；支持 `Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` 重做（Windows 也支持 `Ctrl+Y`），不另设按钮。粘贴时按纯文本处理，不引入外部富文本样式。 |
| 字号与字形 | 字号 `10/12/14/16/18/24/32 pt`（默认 `12pt`）；支持加粗、斜体、删除线、链接（`http`/`https`/`mailto`）与清除格式。 |
| 字体颜色 / 背景颜色 | 文字格式组内提供字体颜色与背景颜色按钮，点击展开紧凑圆润色板：自定义取色（彩虹「+」格，调用系统取色器）、常用色卡、默认/无颜色格；再次点击当前已激活颜色可取消。只对选中的文字生效，未选中时提示「请先选中文字」。 |
| 列表与首行缩进 | 项目符号、编号列表采用紧凑缩进，符号贴近正文左边缘；首行缩进按钮对当前段落或选中段落应用 `2em` 缩进，再点一次取消。首行缩进与列表互斥，清除格式会一并清除。 |
| 自动换行 | 工具栏内一键切换自动换行 / 不换行；偏好写入插件自有存储 `wordWrap`，并以本地存储作为回退与即时缓存。 |
| 查找替换 | 查找、替换为、上一处、下一处、替换、全部替换；按纯文本字面匹配（区分大小写，不支持正则）。 |
| 划词标注 | 点按划词标注按钮进入标注模式，再划选原文并松开鼠标，在侧栏输入批注。标注模式持续到再次点按；标注侧栏可单独收起/展开，隐藏侧栏不会关闭标注模式。 |
| 标注侧栏 | 标注卡片显示原文摘引与批注内容，可定位回正文对应位置或删除；正文改动时批注位置自动随文本移动，引文被改动后标记为「原文已变」。 |
| 格式保存与重开 | `Ctrl/Cmd+S` 通过 Orca 保存原 TXT；若存在未保存的格式/标注，同时另存 `.jianmo.json` 配套文件。软盘主按钮可随时单独保存配套文件。重开稿件后从左上角菜单「打开…」载入匹配的配套文件。 |
| Word 导出 | 从左上角菜单「另存为 → Word 文档 (.docx)」导出当前内容，保留字号、加粗、斜体、删除线、文字颜色、字符背景、项目符号、编号、首行缩进与可点击链接。批注不进入 Word。 |
| TXT 另存为 | 「另存为 → 纯文本 (.txt)」写出当前原文纯文本（不包含任何排版标记）；原稿中本来就有的标点、编号与空格会原样保留。 |
| 字数统计 | 状态栏按中文口播稿习惯估算正文中文字数：自动跳过标题、画面/BGM/音效等提示行、括号内说明与批注。该统计只计中文字符，英文字母与数字不计入。 |
| 多语言界面 | 界面文案随 `window.orca.locale`（或系统语言）在简体中文与英文间切换；标签页标题来自静态 manifest，详见「限制与已知行为」。 |

## 安装到 Orca

### 环境要求

- 已安装 Orca，版本 `>= 1.4.248`。
- 命令行可执行 `orca`（Orca 自带 CLI；Windows 安装目录通常已将其加入 PATH）。
- 已在 macOS 27.0 (arm64) / Orca 1.4.320 通过校验、检查与脚本语法实测；macOS 上使用 `Cmd` 快捷键。

### 方式一：从本地目录安装（开发 / 自用）

将本仓库放到任意本地目录（下文用 `<仓库目录>` 表示），然后在终端执行：

```bash
# 1. 校验插件清单与文件（离线，不执行插件代码）
orca plugin validate "<仓库目录>"

# 2. 查看插件会获得什么权限，以及内容哈希
orca plugin inspect "<仓库目录>"

# 3. 安装；首次安装会要求批准，按提示传入 --approve 后的指纹
orca plugin install "<仓库目录>" --approve <fingerprint>

# 4. 确认已安装
orca plugin list
```

### 方式二：从 GitHub 仓库安装

仓库位于 <https://github.com/bysuyn/orca-jianmo>，可直接用 `owner/repo` 形式安装，或先克隆后按方式一校验：

```bash
# 直接安装（首次会要求按提示批准）
orca plugin install bysuyn/orca-jianmo --approve <fingerprint>

# 或克隆到本地后按方式一安装
git clone https://github.com/bysuyn/orca-jianmo.git
orca plugin validate "orca-jianmo"
orca plugin inspect "orca-jianmo"
orca plugin install "orca-jianmo" --approve <fingerprint>
```

也可以在 Orca 的插件管理界面中，按当前版本提供的入口选择本地文件夹或 Git 仓库安装；授权提示会列出发布者、来源与将要获得的权限，请核对后再确认。

### 安装后的权限与访问说明

插件清单（`orca-plugin.json`）中的实际声明如下：

| 项目 | 值 | 含义 |
| --- | --- | --- |
| `execution` | `sandboxed-ui` | 编辑器页面运行在 Orca 的沙箱 UI 帧中，不执行系统命令，也不直接访问文件系统或网络。 |
| `capabilities` | `storage:own` | 只允许读写插件自己的存储目录，用于保存自动换行偏好（`wordWrap`）。不申请其他存储、网络或系统权限。 |
| `contributes.newFiles` | `new-draft`（`.txt`） | 在 Orca 的“新建文件”入口增加「笺墨新稿 / New draft」。 |
| `contributes.customEditors` | `clean-txt` | 为 `.txt` 与 `.script.txt` 注册自定义编辑器，`priority: default`，`frame: isolated`，入口为 `editor.html`。 |
| `engines.orca` | `>= 1.4.248` | 最低 Orca 版本要求。 |
| `pluginApi` | `1` | 使用的 Orca 插件 API 版本。 |

说明：

- 该插件包含可执行界面代码，Orca 安装或启用时会要求 `--approve <fingerprint>`；指纹绑定该插件的版本、文件与权限，升级后可能变化，请以 Orca 提示为准。
- 作为自定义编辑器，它只处理用户在 Orca 中主动打开或新建并交给它的文档；Orca 对编辑器的提示是“an editor reads every file it opens”。插件不会扫描磁盘、目录或工作区。
- 因为 `.txt` 被注册为默认自定义编辑器，安装后打开 `.txt` 可能默认进入本编辑器；如不希望接管全部 `.txt`，可在 Orca 中调整默认打开方式，或停用/卸载本插件。
- 从本地目录安装时，Orca 中的插件键通常显示为 `local.clean-txt-reader`（由本地来源前缀与 manifest 的 `id` 组成）；从 Git 仓库安装时前缀由 Orca 分配，用 `orca plugin list` 查看实际键名即可。

### 快速验证

1. 用 Orca 新建一个「笺墨新稿」或打开任意 `.txt`。
2. 输入几段文字，尝试加粗、字号、文字颜色、背景颜色、列表与首行缩进。
3. 开启划词标注模式，划选文字并写一条批注。
4. 按 `Ctrl/Cmd+S`，确认原 TXT 保存，并在提示时保存 `.jianmo.json`。
5. 从左上角菜单选择「另存为 → Word 文档 (.docx)」，确认样式与链接保留且不含批注。

## 使用说明

### 新建与打开

- 通过 Orca 的“新建文件”入口选择「笺墨新稿 / New draft」，或直接打开 `.txt` / `.script.txt` 文件。
- 正文始终以普通文本保存；字号、字形、颜色、列表、首行缩进、链接与批注只保存在 `.jianmo.json` 配套文件中。
- 只读文档会以只读状态打开，格式按钮禁用。

### 保存与重开

- **保存原 TXT**：`Ctrl/Cmd+S` 调用 Orca 文档保存流程写入当前 TXT。若只有正文改动、没有待保存的格式或批注，不会弹出配套文件保存框。
- **同时保存格式与批注**：`Ctrl/Cmd+S` 时若存在未保存的格式或批注，会弹出 `.jianmo.json` 保存对话框；取消或保存失败时保留“格式或标注未保存”提示，不误报成功。
- **单独保存配套文件**：点击右上方软盘主按钮可随时保存 `.jianmo.json`，建议与 TXT 使用相同主文件名。
- **重开并恢复**：重新打开 TXT 后，从左上角品牌菜单点击「打开…」，选择对应的 `.jianmo.json`。插件不会自动扫描相邻文件，也不会自动配对载入。
- **版本校验**：配套文件记录了当前正文的 SHA-256 摘要；若 TXT 在保存配套文件后被其他程序修改，或与配套文件不匹配，载入会被拒绝并提示「稿件版本不匹配」。若当前有未保存的格式或批注，需先保存后再载入（提示「请先保存当前格式与标注」）。
- **未保存提示**：存在未保存的格式或批注时，页脚会显示「格式或标注未保存」，关闭页面前会尝试触发离开确认（受宿主环境支持限制）；请及时保存 `.jianmo.json`，未保存的格式与批注不在 TXT 中。

### 排版与颜色

- 先选中文字，再使用字号、加粗、斜体、删除线、字体颜色、背景颜色、链接或清除格式。
- 颜色只对选中的文字生效；未选中文字时会给出提示。清理格式会同时移除字号、字形、链接、字体颜色、背景颜色、列表与首行缩进。
- 链接支持 `http://`、`https://` 与 `mailto:`；其他协议会被拒绝。为避免在编辑器内误跳转，正文中的链接点击不会打开外部页面，链接地址会保留在格式与导出的 Word 中。
- 列表与首行缩进互斥：应用列表会清除首行缩进，应用首行缩进会清除列表。

### 查找替换

- 点击工具栏的查找替换按钮打开子栏，输入查找内容与替换内容，使用上一处/下一处定位，或执行替换 / 全部替换。
- 快捷键：`Ctrl/Cmd+F` 打开查找并聚焦查找框；`Ctrl/Cmd+H` 打开查找并聚焦替换框。

### 划词标注

1. 点击工具栏的划词标注按钮开启标注模式（按钮呈按下状态，正文光标变为十字）。
2. 划选需要评论的原文并松开鼠标，标注侧栏会打开批注输入区，显示引用原文。
3. 输入批注并点击添加。批注卡片会显示原文摘引与批注内容，可定位回正文或删除。
4. 可点击侧栏按钮或收起按钮隐藏/展开标注区；隐藏标注区不影响标注模式状态。
5. 正文编辑时，批注位置会尽量跟随文本移动；如果被引用的原文被修改，该批注会标记为「原文已变」，无法再定位，但仍保留在侧栏与配套文件中。
6. 也可在编辑器获得焦点时选中文字后按 `Ctrl/Cmd+M` 直接打开批注输入区。

限制：单条批注引文最长 2048 个字符，批注内容最长 2000 个字符，每个稿件最多 1000 条批注。

### 导出

- **Word（.docx）**：左上角品牌菜单 →「另存为」→「Word 文档 (.docx)」。导出当前编辑内容，保留字号、加粗、斜体、删除线、文字颜色、背景色、项目符号、编号、首行缩进与链接。审稿批注与旧式内嵌批注标记不会进入 Word；Word 中只保留被引用的原文。
- **纯文本（.txt）**：左上角品牌菜单 →「另存为」→「纯文本 (.txt)」。另写一份当前原文的纯文本，不含任何格式标记。

### 状态栏

- 左侧显示估算字数（单位：字 / chars），只统计正文中的中文字符；标题、画面/BGM/音效/镜头等提示行、括号内说明与批注不计入。适合口播稿、分镜稿与中文剧本估算；纯英文内容会显示 `0`。
- 右侧显示保存状态，例如「已保存」「已取消」「已载入」「格式或标注未保存」「稿件版本不匹配」等。

## 快捷键

| 快捷键（Windows/Linux） | macOS | 作用 |
| --- | --- | --- |
| `Ctrl+S` | `Cmd+S` | 保存原 TXT；有未保存的格式或批注时同时保存 `.jianmo.json` |
| `Ctrl+F` | `Cmd+F` | 打开查找栏并聚焦查找框 |
| `Ctrl+H` | `Cmd+H` | 打开查找栏并聚焦替换框 |
| `Ctrl+M` | `Cmd+M` | 编辑器有焦点且选中文字时，打开批注输入区 |
| `Ctrl+Z` | `Cmd+Z` | 撤销 |
| `Ctrl+Shift+Z`（Windows 也可用 `Ctrl+Y`） | `Cmd+Shift+Z` | 重做 |
| `Esc` | `Esc` | 关闭品牌菜单或颜色面板 |

> 提示：主保存按钮的悬停提示会按平台显示 `保存 (Ctrl+S)` 或 `保存 (Cmd+S)`。在窄面板下，鼠标滚轮位于工具栏上时会横向滚动工具栏。

## 配套文件 `.jianmo.json`

配套文件建议与 TXT 同名，保存为 `<原文件名>.jianmo.json` 更不易混淆；默认保存名取自编辑器显示名（`<显示名>.jianmo.json`），可在保存对话框中改为与稿件相同的名称。

文件为 UTF-8 JSON，结构示例：

```json
{
  "format": "jianmo/1",
  "digest": "<当前正文的 SHA-256 十六进制摘要>",
  "ranges": [
    { "pos": 0, "len": 4, "attrs": { "bold": true, "size": "16pt" } }
  ],
  "notes": [
    { "start": 0, "quote": "原文摘引", "note": "批注内容" }
  ]
}
```

- `digest`：规范化换行（`\r\n` / `\r` → `\n`）后的正文 UTF-8 文本的 SHA-256，用于防止配套文件错配。
- `ranges`：格式范围，`pos` 与 `len` 基于规范化正文的 JavaScript 字符串索引；`attrs` 仅允许白名单中的格式属性（`bold`、`italic`、`strike`、`size`、`link`、`list`、`firstline`、`color`、`background`）。
- `notes`：批注列表，`start` 可为 `null`（原文已变），`quote` 最长 2048 字符，`note` 最长 2000 字符。
- 兼容导入旧版 `.notes.json` 使用的 `orca-txt-notes/1` 格式（批注格式）。
- 安全限制：配套文件最大 32 MB，格式范围最多 250000 条，批注最多 1000 条；格式属性会经过白名单校验，非法文件会被拒绝。
- **隐私提醒**：配套文件包含正文摘引、批注与链接目标，可能与稿件正文同等敏感。请与稿件一起保存或备份，不要提交到版本库、公开网盘或聊天群。

完整格式说明见 [`docs/COMPANION_FORMAT.md`](./docs/COMPANION_FORMAT.md)。仓库 [`examples/`](./examples/) 提供了可直接试用的示例稿件与配套文件。

## 限制与已知行为

- **仅作为 Orca 插件运行**：依赖 Orca 的文档会话、文件保存对话框与插件存储 API，不是独立网页应用，不能脱离 Orca 单独使用。
- **TXT 不保存样式**：`.txt` 本身只能承载纯文本；字号、颜色、列表、缩进、链接与批注都依赖 `.jianmo.json`。用其他编辑器打开 TXT 时只能看到原文。`.jianmo.json` 不会自动加载，需要手动从菜单打开。
- **格式/批注可能丢失**：未保存的格式与批注不写入 TXT；关闭或崩溃前未保存 `.jianmo.json` 时需要重新添加。修改正文后需再次保存配套文件，否则摘要会不匹配。
- **Word 导出为轻量 OOXML**：只导出正文、基本字符格式、列表、首行缩进与链接；不包含批注、页眉页脚、图片、表格、自定义页面设置或复杂样式。包含 XML 非法控制字符时导出会失败并提示。导出文件大小上限约 64 MB。
- **旧式内嵌批注**：正文中的 `〖原文｜批注：…〗` 与 `【批注：…】` 会被识别为只读批注卡片显示在侧栏；导出 Word 时会移除这些内嵌标记，只保留引用原文；原 TXT 不会被清理。
- **列表为单级**：当前仅支持项目符号与编号列表，不开放多级列表缩进格式。
- **颜色作用于选区**：字体颜色与背景颜色只应用于选中的文字，未选中文字不会修改整段。
- **字数统计只计中文**：英文字母、数字、标点不计入状态栏字数；非中文稿件的字数显示可能为 `0`。
- **标签页标题为静态字符串**：Orca 从 `contributes.customEditors[].title` 读取固定的编辑器标题，且没有运行时修改标题的帧 API。当前使用单一语言标题；如希望英文界面也显示英文名称，可在发布时把 manifest 的 `customEditors[0].title` 与 `name` 改为对应英文，或等待 Orca 支持本地化标题。
- **运行时无网络**：不加载 CDN、不发送遥测、不检查更新；所有脚本、图标与样式都在 `vendor/` 中随仓库提供。

## 常见问题

**Q：为什么按了 `Ctrl+S` 没有弹出 `.jianmo.json` 保存框？**
A：这是预期行为。只有存在未保存的格式或批注（例如改过字号、颜色、列表、缩进或批注）时，`Ctrl+S` 才会在保存 TXT 之外同时提示保存配套文件；如果只改了正文，只会保存原 TXT。软盘主按钮可以随时单独保存配套文件。

**Q：重开稿件后格式和批注不见了？**
A：请确认已保存 `.jianmo.json`，并在重开 TXT 后从左上角品牌菜单点击「打开…」选择它；插件不会自动扫描相邻文件。如果仍然无法载入，请检查提示是否为「稿件版本不匹配」——TXT 在保存配套文件后被修改过时，摘要校验会拒绝加载，需要重新载入旧正文或重新排版后保存。

**Q：为什么 Word 文档里没有审稿批注？**
A：按设计，批注属于审稿信息，只保存在 `.jianmo.json` 与侧栏中，不进入 Word；导出的 Word 只包含被批注引用的原文与排版样式。

**Q：导出的 Word 能保留链接吗？**
A：可以。`http`、`https`、`mailto` 链接会写入 Word 的超链接关系；非这三种协议会被拒绝。编辑器内直接点击正文链接不会跳转，避免误操作。

**Q：为什么打开 `.txt` 都默认进了这个编辑器？**
A：插件以 `priority: default` 注册了 `.txt` 与 `.script.txt` 的自定义编辑器。如不想让它接管全部 `.txt`，可以在 Orca 中调整默认编辑器、停用插件，或仅在需要时使用「打开方式」。

**Q：`.jianmo.json` 可以手动改名吗？**
A：可以，但从菜单「打开…」手动选择即可；建议与 TXT 保持相同主文件名便于识别。请不要手动修改文件内部的 `digest` 或格式字段，否则会校验失败。

**Q：为什么正文里有 `〖…｜批注：…〗` 这样的文字？**
A：这是旧版稿件中可能存在的内嵌批注写法，编辑器会解析并在侧栏以只读卡片显示，导出 Word 时会剔除标记只保留引用原文；原 TXT 文件不会被自动修改。需要清理时请手动编辑 TXT。

**Q：支持多级列表、图片、表格或自定义页面大小吗？**
A：不支持。当前范围是纯文本写稿与基础排版，列表为单级，Word 导出也不包含图片、表格与页面设置。

**Q：可以在其他浏览器或手机上单独运行吗？**
A：不行。`editor.html` 依赖 Orca 注入的文档、文件与存储 API；离开 Orca 后无法新建、保存或载入文件。

## 隐私与安全声明

- **本地运行，无网络访问**：插件不请求任何网络资源，不加载 CDN，不包含遥测、统计、广告、账号或更新检查；不收集、不上传任何稿件内容、批注或使用数据。所有脚本、样式、字体回退与图标均随仓库提供，第三方许可证见 `vendor/`。
- **最小权限**：`execution: sandboxed-ui`，仅申请 `storage:own`。插件不申请 shell、剪贴板读取、网络、任意文件系统或其他插件数据权限。
- **文件访问边界**：稿件读写全部经由 Orca 的文档会话与保存对话框完成；插件只处理用户主动打开或新建并交给它的文件，不扫描目录，不读取用户记忆、标注库或其他稿件。用户主动选择保存位置时，由 Orca 系统文件对话框完成写入。
- **本地偏好**：自动换行偏好保存在插件自有存储 `wordWrap`，并写入当前窗口的 `localStorage`（键 `jianmo:wordWrap`）作为回退；不包含任何稿件内容。
- **敏感数据提醒**：`.jianmo.json` 含原文摘引、批注与链接目标，请与稿件同等保管；不要将真实稿件、配套文件或导出的 `.docx` 提交到本仓库（`.gitignore` 已排除常见稿件/配套文件/凭据文件，但仍请提交前自行检查）。
- **第三方依赖**：Quill 2.0.3（BSD-3-Clause）与 Lucide Static 0.468.0（ISC，部分图标源自 Feather，MIT）均打包在 `vendor/` 并附带许可声明；本地自绘图标与 Lucide 图标同风格。为适配 Orca 的内容安全策略（CSP），打包的 Quill 将 webpack 全局对象回退替换为 `globalThis`；打包代码中不含 `eval` 或 `new Function`。
- **问题报告**：请通过 [GitHub Issues](https://github.com/bysuyn/orca-jianmo/issues) 或 [Security Advisories](https://github.com/bysuyn/orca-jianmo/security/advisories/new) 报告问题；提交日志或截图前请注意打码稿件内容与本地路径。

## 依赖与第三方许可

- **Quill 2.0.3** — BSD-3-Clause，许可证见 [`vendor/LICENSE-Quill.txt`](./vendor/LICENSE-Quill.txt) 与 [`vendor/quill.js.LICENSE.txt`](./vendor/quill.js.LICENSE.txt)。
- **Lucide Static 0.468.0** — ISC，许可证见 [`vendor/icons/LICENSE.txt`](./vendor/icons/LICENSE.txt)（部分源自 Feather，MIT）。
- `vendor/icons/first-line-indent.svg`、`font-color.svg`、`word-doc.svg` 为项目自绘的同风格本地图标；`vendor/icons/highlight.svg` 与 `file-text.svg` 使用 Lucide 路径；`images/editor-icon.png` 由 Lucide Feather 图标栅格化生成。
- 完整第三方声明随 `vendor/` 目录分发；再分发时请保留这些许可文件。

## 开发与贡献

- 本项目无需构建步骤：`editor.html` 直接加载本地 `vendor/quill.js` 与 ES 模块 `editor.js`。
- 目录说明、模块职责、校验命令与手工测试清单见 [`docs/DEVELOPMENT.md`](./docs/DEVELOPMENT.md)。
- 修改清单或代码后，建议执行 `orca plugin validate .` 与 `orca plugin inspect .` 确认插件合法且权限未意外扩大。
- 欢迎提交 Issue 与 Pull Request；提交前请确认不包含个人稿件、本地绝对路径、账号信息或密钥。

### 仓库结构

```text
.
├── orca-plugin.json          Orca 插件清单（id、版本、权限、贡献点）
├── editor.html               编辑器页面结构
├── editor.css                单排圆润工具栏、色板、侧栏与响应式样式
├── editor.js                 编辑器主逻辑（格式、保存、查找、批注、导出入口）
├── lang.js                   简体中文 / 英文界面文案
├── model.js                  文本差分、换行保留、批注定位、SHA-256 摘要与旧批注读取
├── rich.js                   格式白名单、span 提取与 Word OOXML 生成
├── docx.js                   ZIP / DOCX 写入器
├── annotations.js            旧式内嵌批注解析与格式化工具
├── script-blocks.js          口播正文识别与中文字数统计
├── images/editor-icon.png    插件与标签页图标
├── vendor/                   本地依赖（Quill、Lucide 图标及许可声明）
├── docs/                     格式说明、开发文档与截图占位
├── examples/                 示例稿件与配套文件
├── CHANGELOG.md              版本变更记录
├── LICENSE                   MIT 许可证
├── .gitignore                忽略本地稿件、配套文件与凭据
└── .gitattributes            文本与二进制属性
```

## 许可证

除非另有说明，本项目代码以 **MIT License** 发布（Copyright (c) 2026 Suyn），详见 [LICENSE](./LICENSE)。第三方组件（Quill、Lucide 等）适用其各自许可证，声明见 `vendor/` 目录。

## English Summary

**Orca Jianmo** (笺墨) is a local-first TXT writing, formatting and review-annotation editor plugin for Orca. It keeps the manuscript as plain `.txt` while storing rich formatting (font size, bold/italic/strikethrough, text and background colors, links, lists, 2em first-line indent, word wrap), find & replace, and side-panel annotations in a companion `.jianmo.json` file validated by a SHA-256 digest. It can export Word (`.docx`) with formatting and hyperlinks (annotations excluded) or a clean plain-text copy. The UI is a single-row rounded toolbar with Chinese/English labels; all assets are bundled locally and the plugin makes no network requests.

- **Install**: `orca plugin validate <dir>`, `orca plugin inspect <dir>`, then `orca plugin install <dir> --approve <fingerprint>`; Orca `>= 1.4.248` required.
- **Permissions**: `execution: sandboxed-ui`; the only capability requested is `storage:own` (used for the `wordWrap` preference). Documents are read and written only through Orca's document session and save dialogs; no filesystem scanning, telemetry, or remote code.
- **Privacy**: No network access, no analytics, no accounts or keys. Companion files contain quoted text, comments and link targets, so treat them as sensitive as the draft itself and never commit real drafts or sidecars.
- **License**: MIT for project code; third-party notices (Quill 2.0.3 BSD-3-Clause, Lucide Static 0.468.0 ISC) are included under `vendor/`.
- **Version**: `1.8.9`. Repository: <https://github.com/bysuyn/orca-jianmo>. See `CHANGELOG.md` and `docs/` for details.
