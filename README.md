# 笺墨 · Orca Jianmo

> **原生版 2.0.2：官方原版 Orca 请用 Ctrl+S 保存。单击「保存」依赖另行适配的 Orca。** 原版中的「提交修改」只把内容交给编辑器，不保证写回文件。本仓库只发布插件，不提供修改版 Orca。

| 你要打开的稿件 | 下载与源码 | 修改保存在哪里 |
| --- | --- | --- |
| `.jianmo` | [原生版 2.0.2 安装包](https://github.com/bysuyn/orca-jianmo/releases/download/native-v2.0.2/orca-jianmo-native-2.0.2.zip) · [源码](./native/) | 确认批注后，点正文按 **Ctrl+S**，由 Orca 写回当前可写文件 |
| `.txt`、`.jianmo.txt` | [TXT 兼容版 1.9.0](https://github.com/bysuyn/orca-jianmo/releases/tag/v1.9.0) · 仓库根目录 | 旧单稿 `.jianmo.txt` 的编辑保存在插件本机存储；普通 TXT 的排版与批注使用配套文件 |

## 原生版 2.0.2：一份文件交稿

1. 下载上表中的原生版 ZIP，解压到空文件夹。也可以从源码中单独选取 `native/`。**不要选整个仓库**，根目录是另一个插件。两版可共存，原生版不会替换 TXT 版。
2. 在含原生版 `orca-plugin.json` 的目录运行以下命令。确认名称为「笺墨 · 原生稿」、版本为 2.0.2、仅申请 `storage:own`（自动换行偏好）后，按 Orca 提示核对并批准指纹。插件使用沙箱 UI，清单要求 Orca ≥ 1.4.248。

```sh
orca plugin validate .
orca plugin inspect .
orca plugin install .
```

3. 新建「笺墨原生稿」，或打开工作区内的可写 `.jianmo` 文件。正文、字号、颜色、加粗、行内批注和锚点都在同一文件里。选中文字写批注，点「添加」或「更新批注」确认。改字后可用工具栏撤销、重做，批注范围会跟随正文恢复。
4. 完成输入法选词，点回正文，直接按 **Ctrl+S**（macOS 用 Cmd+S），无需先点「提交修改」。检查标签上的未保存圆点是否消失。如仍有圆点、只读、冲突或失败提示，请保留当前页，核对文件路径和版本。协作时双方要打开同一路径；附件副本不会同步回原件。

**从旧稿迁移：** 先在 TXT 版中确认看到的是最新内容，再「导出笺墨副本」。保留原件，把导出副本的 `.jianmo.txt` 后缀改成 `.jianmo` 后打开。可用仓库里的[旧格式示例](./examples/sample.jianmo.txt)的副本试读。普通 TXT 不能直接改名；有配套文件的稿件须先在 TXT 版载入批注与格式。原生版导出的 Word 和纯文本不含批注，交接时请发原生稿。

**验证范围：** 在 Windows 隔离的 Orca 1.4.326 桌面副本中，按原版保存流程验证了 Ctrl+S 写回；单击写回只在另行适配的测试宿主中验证。自动化输入不代表所有平台或物理键盘均已实测。详见[原生版发布说明](https://github.com/bysuyn/orca-jianmo/releases/tag/native-v2.0.2)。

---

## TXT 兼容版 1.9.0

以下功能、安装及开发说明仅针对仓库根目录的 TXT 插件。

> 在 Orca 中使用的本地写稿、排版与审稿标注编辑器，支持传统 TXT + 配套 JSON，以及单文件 `.jianmo.txt` 稿件。界面中文为主，随 Orca 语言在简体中文与英文之间切换。

- 当前版本：`1.9.0`
- 仓库：<https://github.com/bysuyn/orca-jianmo>
- 作者：Suyn
- 运行环境：Orca `>= 1.4.248`（`pluginApi: 1`）
- 执行方式：`sandboxed-ui`（沙箱 UI）
- 申请权限：仅 `storage:own`（用于自动换行偏好与单文件稿件的本机保存/恢复）
- 许可证：MIT（详见 [LICENSE](./LICENSE)）

> 截图占位：编辑器主界面、行内批注徽章、标注侧栏与 logo 菜单截图待补充，说明见 [`docs/screenshots/README.md`](./docs/screenshots/README.md)。

## 项目简介

笺墨（Orca Jianmo）是一个面向中文写稿场景的本地编辑器插件。它提供两种保存稿件的方式：

1. **单文件 `.jianmo.txt`（推荐，1.9.0 起）**：文件由带版本头的可读正文和尾部「【笺墨排版】」数据区组成，按内容识别，不依赖所在目录或文件名。直接打开 `.jianmo.txt` 即可编辑正文、字号排版、颜色/高亮与批注；修改自动保存到本机插件私有存储，关闭后再次打开同一文件会恢复本机修改。原附件/项目源稿不会被回写；需要备份、跨设备或交付时，用品牌菜单的「导出笺墨副本」生成新的 `.jianmo.txt`。
2. **传统 TXT + 配套 `.jianmo.json`**：正文始终是普通 `.txt` 纯文本，字号、颜色、列表、首行缩进、链接与批注保存在同名配套文件中，需要时通过品牌菜单「打开…」手动载入；兼容旧版 `.notes.json`。

编辑器采用单排圆润工具栏和青绿配色，支持 `10/12/14/16/18/24/32 pt` 字号、加粗、斜体、删除线、文字颜色、背景高亮、链接、清除格式、项目符号、编号列表、首行缩进、自动换行、查找替换、行内批注与标注侧栏；可导出 Word（`.docx`）、纯文本（`.txt`）或笺墨单文件副本（`.jianmo.txt`）。所有依赖均随仓库本地提供，运行时不访问网络。

## 功能特性

| 功能 | 说明 |
| --- | --- |
| 单排圆润工具栏 | 按钮分组为圆角胶囊；窄面板下工具栏可横向滚动，不换行。左上角品牌按钮点开圆角下拉菜单，包含「导出笺墨副本」、「打开…」（仅传统 TXT）与「另存为」→ Word / 纯文本。 |
| TXT / 单文件编辑 | 注册 `.jianmo.txt`、`.script.txt` 与 `.txt` 编辑器，并提供「笺墨新稿 / New draft」新建入口；`.jianmo.txt` 按版本头自动识别。支持 `Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` 重做（Windows 也支持 `Ctrl+Y`），不另设按钮。粘贴按纯文本处理。 |
| 字号与排版 | 字号 `10/12/14/16/18/24/32 pt`（默认 `12pt`）；支持加粗、斜体、删除线、链接（`http`/`https`/`mailto`）与清除格式。 |
| 字体颜色 / 背景高亮 | 文字格式组内提供字体颜色与背景颜色按钮，点击展开紧凑圆润色板：自定义取色（彩虹「+」格，调用系统取色器）、常用色卡、默认/无颜色格；再次点击当前已激活颜色可取消。只对选中的文字生效，未选中时提示「请先选中文字」。背景色可用于黄色重点备注（如 `#fef08a`）。 |
| 列表与首行缩进 | 项目符号、编号列表采用紧凑缩进，符号贴近正文左边缘；首行缩进按钮对当前段落或选中段落应用 `2em` 缩进，再点一次取消。首行缩进与列表互斥，清除格式会一并清除。 |
| 自动换行 | 工具栏内一键切换自动换行 / 不换行；偏好写入插件自有存储 `wordWrap`，并以本地存储作为回退与即时缓存。 |
| 查找替换 | 查找、替换为、上一处、下一处、替换、全部替换；按纯文本字面匹配（区分大小写，不支持正则）。 |
| 划词标注与行内批注 | 点按划词标注按钮进入标注模式，划选原文并松开鼠标后在侧栏输入批注。批注引文以浅蓝色背景 + 下划线高亮，批注内容显示为绿色可点击徽章；点击徽章可在右侧标注栏编辑并「更新批注」。批注不写入正文，保存在配套 `.jianmo.json` 或单文件数据区。 |
| 标注侧栏 | 标注卡片显示原文摘引与批注内容，可定位回正文对应位置或删除；正文改动时批注位置随实际编辑移动，引用原文被改后标记为「原文已变」。隐藏标注侧栏不会关闭标注模式，也不会隐藏行内徽章。 |
| 单稿本机保存与恢复 | 对 `.jianmo.txt` 单稿，修改自动保存（约 180ms 防抖），保存按钮、`Ctrl/Cmd+S` 与 Orca 编辑器 flush 事件也可触发；保存到插件私有存储（键 `draft.<完整输入内容 SHA-256>`），状态显示「已保存至本机」「已恢复本机修改」。不回写原附件。 |
| 保存格式与重开（传统 TXT） | 保存按钮与 `Ctrl/Cmd+S` 统一流程：先保存原 TXT；若存在未保存的格式/批注，再提示保存 `.jianmo.json`；仅改正文时静默保存 TXT，不弹出配套文件框。已载入的配套文件在正文改动后提示「更新配套文件」。 |
| Word 导出 | 从左上角菜单「另存为 → Word 文档 (.docx)」导出当前内容，保留字号、加粗、斜体、删除线、文字颜色、字符背景高亮、项目符号、编号、首行缩进与可点击链接。批注与单文件数据尾注不进入 Word。 |
| 导出笺墨副本 | 品牌菜单顶部「导出笺墨副本」写出新的 `.jianmo.txt`，包含当前正文、字号排版、颜色/高亮、链接与批注；用于备份、跨设备、交付或把传统 TXT + 配套 JSON 转成单文件。 |
| 纯文本导出 | 「另存为 → 纯文本 (.txt)」只写出正文：不含单文件版本头与数据尾注，也不含任何排版标记或批注；原稿中本来就有的标点、编号与空格原样保留。 |
| 双字数统计 | 状态栏同时显示「全文字数」与「口播稿字数」（英文 `Total CJK` / `Spoken CJK`）。两者都只统计中文字符；口播稿字数自动跳过标题/章节、画面/BGM/音效等提示行、素材/占位块、括号内说明与批注。 |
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

安装 TXT 兼容版时，建议显式指定 `v1.9.0`：

```bash
# 指定 v1.9.0，或下载对应 Release 附件/克隆后按方式一安装
orca plugin install bysuyn/orca-jianmo@v1.9.0 --approve <fingerprint>
git clone --branch v1.9.0 https://github.com/bysuyn/orca-jianmo.git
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
| `capabilities` | `storage:own` | 只允许读写插件自己的存储目录：自动换行偏好 `wordWrap`，以及 `.jianmo.txt` 单稿的本机保存/恢复记录 `draft.<内容哈希>`（包含当前正文、格式与批注）。不申请其他存储、网络或系统权限。 |
| `contributes.newFiles` | `new-draft`（`.txt`） | 在 Orca 的“新建文件”入口增加「笺墨新稿 / New draft」。 |
| `contributes.customEditors` | `clean-txt` | 为 `.jianmo.txt`、`.script.txt` 与 `.txt` 注册自定义编辑器，`priority: default`，`frame: isolated`，入口为 `editor.html`。 |
| `engines.orca` | `>= 1.4.248` | 最低 Orca 版本要求。 |
| `pluginApi` | `1` | 使用的 Orca 插件 API 版本。 |

说明：

- 该插件包含可执行界面代码，Orca 安装或启用时会要求 `--approve <fingerprint>`；指纹绑定该插件的版本、文件与权限，升级后可能变化，请以 Orca 提示为准。
- 作为自定义编辑器，它只处理用户在 Orca 中主动打开或新建并交给它的文档；Orca 对编辑器的提示是“an editor reads every file it opens”。插件不会扫描磁盘、目录或工作区。
- 因为 `.jianmo.txt`、`.txt` 等被注册为默认自定义编辑器，安装后打开这些文件可能默认进入本编辑器；如不希望接管全部 `.txt`，可在 Orca 中调整默认打开方式，或停用/卸载本插件。
- 从本地目录安装时，Orca 中的插件键通常显示为 `local.clean-txt-reader`（由本地来源前缀与 manifest 的 `id` 组成）；从 Git 仓库安装时前缀由 Orca 分配，用 `orca plugin list` 查看实际键名即可。

### 快速验证

1. 用 Orca 新建一个「笺墨新稿」或打开任意 `.txt`；也可直接打开 `examples/sample.jianmo.txt`。
2. 输入几段文字，尝试字号、加粗、文字颜色、背景高亮、列表与首行缩进。
3. 开启划词标注模式，划选文字并写一条批注；确认蓝色引文高亮与绿色批注徽章出现，点击徽章可修改批注。
4. 若打开的是 `.jianmo.txt`，修改后等待状态显示「已保存至本机」，关闭并重新打开同一文件，确认显示「已恢复本机修改」；若为传统 `.txt`，按 `Ctrl/Cmd+S` 确认保存原 TXT，并按提示保存 `.jianmo.json`。
5. 从左上角菜单选择「导出笺墨副本」生成 `.jianmo.txt`，再分别测试「Word 文档 (.docx)」与「纯文本 (.txt)」导出。
6. 确认 Word 保留字号、颜色/高亮、列表、首行缩进与链接且不含批注；纯文本不含版本头、数据尾注、格式或批注。

## 使用说明

### 新建与打开

- 通过 Orca 的“新建文件”入口选择「笺墨新稿 / New draft」（`.txt`），或直接打开 `.jianmo.txt` / `.script.txt` / `.txt` 文件。
- 以 `【笺墨稿｜jianmo/` 开头的文件会按**单文件稿件**打开，显示「笺墨单文件 / Orca Jianmo manuscript」标识，并隐藏「打开…」配套文件入口；其他文件按传统 TXT 打开，可手动载入 `.jianmo.json`。
- 只读文档会以只读状态打开，编辑与格式按钮禁用；校验失败的单文件稿件会锁定并提示「单文件校验失败，仅供查看」。

### 单文件 `.jianmo.txt` 与本机保存（1.9.0）

- **文件结构**：文件开头是版本头 `【笺墨稿｜jianmo/2】`，随后是可读正文，末尾是「【笺墨排版】」及一行 JSON 数据（`check` 校验值、`ranges` 格式范围、`notes` 批注）。复制文件到其他目录、更改路径或文件名后仍可按内容识别，不依赖所在目录。
- **自动保存**：在单文件稿件中修改正文、格式或批注后，约 180ms 防抖自动保存；右上角保存按钮、`Ctrl/Cmd+S`（macOS 为 `Cmd+S`）以及 Orca 的 `editor.flush` 事件也会触发保存。保存成功后状态显示「已保存至本机」，未保存时页脚显示「有未保存修改」。
- **本机恢复**：保存记录写入插件私有存储 `storage:own`，键为 `draft.<打开时完整文件内容的 SHA-256>`，值为 `{file, revision}`，其中 `file` 是包含当前正文、格式与批注的完整单文件内容。关闭后再次打开同一文件（相同内容，含交付方写入的版本/交付标识）会自动恢复本机修改，状态显示「已恢复本机修改」。
- **不回写原附件**：单稿保存只写入本机插件私有存储，不写回原附件、原路径或项目源稿，也不修改原文件；适合从附件/交付包打开的只读或只读属性稿件。
- **冲突保护**：如果打开期间宿主报告文档内容已在别处变化，或保存时发现本机修订已过期，编辑会立即锁定并提示「稿件已在别处修改，已停止写入，请另存副本核对」，不会覆盖他人修改；此时仍可从品牌菜单导出笺墨副本、纯文本或 Word 以保留/比较内容。
- **只读与损坏**：只读文档会锁定并提示「只读」；单文件版本头/校验值/格式数据不合法时锁定并提示「单文件校验失败，仅供查看」，不会写入。
- **交付与备份边界**：本机保存仅限当前电脑、当前 Orca 配置/插件存储；**不做跨设备同步，也不保证多端或多窗口同时编辑**。跨设备、交回他人、备份最新修改前，请点击品牌菜单「导出笺墨副本」生成一份新的 `.jianmo.txt`，再交付导出的文件。不同交付版本（内容或交付标识不同）不会共享本机修改。
- **不要手改尾注**：尾部 JSON 与 `check` 用于校验正文与排版数据是否对应；手动删改版本头、尾注或正文可能导致校验失败并锁定。需要交给其他程序时请用「另存为 → 纯文本」；需要保留样式和批注时用「导出笺墨副本」。

### 保存与重开（传统 TXT + `.jianmo.json`）

- **统一保存流程**：保存按钮与 `Ctrl/Cmd+S` 均先调用 Orca 保存原 TXT。若存在未保存的格式或批注修改，会弹出 `.jianmo.json` 保存对话框；取消或保存失败时保留“格式或标注未保存”提示，不误报成功。
- **仅改正文**：如果只改正文、没有未保存的格式/批注修改，不会弹出配套文件保存框，只静默保存原 TXT。
- **更新配套文件**：若已经载入过 `.jianmo.json`，之后只修改正文，页脚会出现「更新配套文件」按钮并提示「正文已保存，配套文件待更新」。点击该按钮可保存新的正文摘要、格式范围与批注位置；否则下次载入旧配套文件会因摘要不匹配被拒绝。
- **重开并恢复**：重新打开 TXT 后，从左上角品牌菜单点击「打开…」，选择对应的 `.jianmo.json`。插件不会自动扫描相邻文件，也不会自动配对载入。有未保存的格式/批注时需先保存或取消修改。
- **版本校验**：配套文件记录了正文的 SHA-256 摘要；若 TXT 在保存配套文件后被其他程序修改，或与配套文件不匹配，载入会被拒绝并提示「稿件版本不匹配」。
- **未保存提示**：存在未保存的格式或批注时，页脚显示「格式或标注未保存」，关闭页面前会尝试触发离开确认（受宿主环境支持限制）。

### 排版、字号与高亮

- 先选中文字，再使用字号、加粗、斜体、删除线、字体颜色、背景颜色、链接或清除格式；字号可选 `10/12/14/16/18/24/32 pt`，颜色与背景高亮只对选中的文字生效。
- 背景色常用于重点备注（例如黄色 `#fef08a`）；常见的写稿排版是标题 24pt 加粗、章节 16pt 加粗并配深青色 `#10615c`、重点词加粗、录制补充加黄色底纹。以上只是示例用法，可在工具栏自由组合。
- 清理格式会同时移除字号、字形、链接、字体颜色、背景颜色、列表与首行缩进。
- 链接支持 `http://`、`https://` 与 `mailto:`；其他协议会被拒绝。为避免在编辑器内误跳转，正文中的链接点击不会打开外部页面，链接地址会保留在格式与导出的 Word 中。
- 列表与首行缩进互斥：应用列表会清除首行缩进，应用首行缩进会清除列表。
- 字号、字形、颜色、背景高亮、列表、首行缩进与链接保存在 `.jianmo.json` 或 `.jianmo.txt` 数据区中；纯文本不保存这些样式；Word 导出会保留这些样式。

### 查找替换

- 点击工具栏的查找替换按钮打开子栏，输入查找内容与替换内容，使用上一处/下一处定位，或执行替换 / 全部替换。
- 快捷键：`Ctrl/Cmd+F` 打开查找并聚焦查找框；`Ctrl/Cmd+H` 打开查找并聚焦替换框。

### 划词标注与行内批注

1. 点击工具栏的划词标注按钮开启标注模式（按钮呈按下状态，正文光标变为十字）。
2. 划选需要评论的原文并松开鼠标，标注侧栏会打开批注输入区，显示引用原文。
3. 输入批注并点击添加。正文中的引文会显示浅蓝色背景与下划线高亮，批注以绿色徽章显示在引文末尾（空间足够且位于行末时）或该段下方（空间不足时预留位置，不遮挡正文）。
4. 点击绿色批注徽章，可在侧栏修改批注内容并点击「更新批注」；也可以在右侧批注卡片上定位回正文或删除批注。隐藏标注侧栏不会关闭标注模式，也不会隐藏行内徽章。
5. 正文编辑时，批注位置会随实际编辑移动；如果被引用的原文被修改，该批注会标记为「原文已变」，无法再定位，但仍保留在侧栏与配套/单文件数据中。
6. 也可在编辑器获得焦点时选中文字后按 `Ctrl/Cmd+M` 直接打开批注输入区。
7. 批注只保存在 `.jianmo.json` 或 `.jianmo.txt` 的尾部数据区，不写入正文可读文本，也不会导出到 Word。

限制：单条批注引文最长 2048 个字符，批注内容最长 2000 个字符，每个稿件最多 1000 条批注。

### 导出与边界

- **导出笺墨副本（`.jianmo.txt`）**：左上角品牌菜单 →「导出笺墨副本」。把当前正文、字号排版、颜色/高亮、链接与批注打包成一份新的单文件稿件；传统 TXT 模式也可用它生成单文件。这是备份、跨设备、交付或回传修改的推荐方式。
- **Word（.docx）**：左上角品牌菜单 →「另存为」→「Word 文档 (.docx)」。导出当前编辑内容，保留字号、加粗、斜体、删除线、文字颜色、背景高亮、项目符号、编号、首行缩进与链接。审稿批注、旧式内嵌批注标记与单文件版本头/数据尾注不会进入 Word；Word 中只保留被批注引用的原文。
- **纯文本（.txt）**：左上角品牌菜单 →「另存为」→「纯文本 (.txt)」。只写出当前正文纯文本，不含单文件版本头、数据尾注、任何格式标记或批注；传统 TXT 模式写出原 TXT 文本，单文件模式写出解码后的正文。
- **边界提醒**：本机保存不是文件导出，不会生成新文件或写回原附件；单文件尾部数据区包含正文摘引、批注与链接目标，可能与稿件正文同等敏感。需要交给别人或长期备份请用「导出笺墨副本」；只需要干净正文时用「纯文本」；需要 Word 排版时用「Word 文档」（批注不在其中）。

### 状态栏

- 页脚左侧在单文件模式显示「笺墨单文件」标识，并显示 **全文字数** 与 **口播稿字数**（英文 `Total CJK` / `Spoken CJK`），两者都只统计中文字符，英文字母、数字与标点不计入。
  - **全文字数**：统计除旧式内嵌批注标记外的全部中文字符（包含标题、章节、提示行与括号说明）。
  - **口播稿字数**：只统计正文行的中文字符；自动跳过标题/章节、画面/BGM/音效/镜头等提示行、素材/占位块、括号内说明与批注。
- 页脚还会显示「有未保存修改」「格式或标注未保存」「正文已保存，配套文件待更新」及保存状态，例如「已保存」「已保存至本机」「已恢复本机修改」「已取消」「已载入」「请先保存当前格式与标注」「稿件版本不匹配」「只读」「单文件校验失败，仅供查看」「稿件已在别处修改，已停止写入，请另存副本核对」等。

## 快捷键

| 快捷键（Windows/Linux） | macOS | 作用 |
| --- | --- | --- |
| `Ctrl+S` | `Cmd+S` | 单文件：保存到本机（自动保存亦生效）；传统 TXT：保存原 TXT，有未保存格式/批注时同时保存 `.jianmo.json` |
| `Ctrl+F` | `Cmd+F` | 打开查找栏并聚焦查找框 |
| `Ctrl+H` | `Cmd+H` | 打开查找栏并聚焦替换框 |
| `Ctrl+M` | `Cmd+M` | 编辑器有焦点且选中文字时，打开批注输入区 |
| `Ctrl+Z` | `Cmd+Z` | 撤销 |
| `Ctrl+Shift+Z`（Windows 也可用 `Ctrl+Y`） | `Cmd+Shift+Z` | 重做 |
| `Esc` | `Esc` | 关闭品牌菜单或颜色面板 |

> 提示：主保存按钮的悬停提示会按平台显示 `保存 (Ctrl+S)` 或 `保存 (Cmd+S)`。在窄面板下，鼠标滚轮位于工具栏上时会横向滚动工具栏。

## 稿件格式：`.jianmo.txt`（`jianmo/2`）与传统 `.jianmo.json`（`jianmo/1`）

### 单文件 `.jianmo.txt`（`jianmo/2`）

单文件由版本头、可读正文与尾部数据区组成，例如：

```text
【笺墨稿｜jianmo/2】
【标题】笺墨单文件示例
【正文】
第一段正文……
【笺墨排版】
{"check":"……","ranges":[…],"notes":[…]}
```

- **按内容识别**：以 `【笺墨稿｜jianmo/` 开头即按单文件解析，与所在目录、文件名和扩展名无关；推荐使用 `.jianmo.txt` 扩展名。
- **尾部 JSON**：`check` 是正文的长度 + FNV-1a 风格校验值，用于发现误改或损坏（**不是密码学认证或签名**）；`ranges` 与 `notes` 的字段、限制和白名单与配套文件一致；交付/打包工具可额外写入 `delivery` 等字段，解码器会忽略未知字段，但本机恢复键按完整文件内容计算。
- **校验与锁定**：解析会检查版本头、数据区位置、`check`、JSON 结构、范围升序不重叠、属性白名单与批注字段；任一项失败即锁定为只读并提示「单文件校验失败，仅供查看」，不会写入。
- **限制**：格式范围最多 250000 条，批注最多 1000 条，单条引文 1–2048 字符，单条批注不超过 2000 字符，格式属性白名单与配套文件相同。
- **本机恢复记录**：保存在插件私有存储 `storage:own`，键为 `draft.<sha256(打开时完整文件内容 LF 规范化后)>`，值为 `{file, revision}`；`revision` 为随机 UUID，每次写入后回读校验，发现外部更新即锁定停止覆盖。
- **隐私提醒**：`.jianmo.txt` 的数据尾注包含正文摘引、批注与链接目标；虽然正文可读，但仍请按稿件敏感级别保管，不要提交到公开仓库、公开网盘或聊天群。

### 传统 `.jianmo.json`（`jianmo/1`）

传统模式中，正文为普通 `.txt`，配套文件为 UTF-8 JSON：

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
- `ranges`：格式范围，`pos` 与 `len` 基于规范化正文（含 Quill 结尾换行）的 JavaScript 字符串索引；`attrs` 仅允许白名单属性（`bold`、`italic`、`strike`、`size`、`link`、`list`、`firstline`、`color`、`background`）。
- `notes`：批注列表，`start` 可为 `null`（原文已变），`quote` 最长 2048 字符，`note` 最长 2000 字符。
- 兼容导入旧版 `.notes.json` 使用的 `orca-txt-notes/1` 格式（批注格式）。
- 安全限制：配套文件最大 32 MB，格式范围最多 250000 条，批注最多 1000 条；格式属性经过白名单校验，非法文件会被拒绝。
- **隐私提醒**：`.jianmo.json` 包含正文摘引、批注与链接目标，请与稿件一起保存或备份，不要提交到版本库、公开网盘或聊天群。

完整格式与校验规则见 [`docs/COMPANION_FORMAT.md`](./docs/COMPANION_FORMAT.md)。仓库 [`examples/`](./examples/) 提供了两种模式的合成示例：传统 `sample.txt` + `sample.jianmo.json`，以及单文件 `sample.jianmo.txt`。

## 限制与已知行为

- **仅作为 Orca 插件运行**：依赖 Orca 的文档会话、文件保存对话框与插件存储 API，不是独立网页应用，不能脱离 Orca 单独使用。
- **单稿本机保存的范围**：只保存在当前电脑、当前 Orca 配置的插件私有存储中，不是跨设备同步；不保证多端或多窗口同时编辑；卸载插件或清除插件数据会移除本机恢复记录，请先用「导出笺墨副本」备份。原附件/项目源稿不会被自动回写。
- **冲突时不覆盖**：单文件稿件在编辑期间若被外部修改，或本机修订已过期，会锁定写入并保留当前界面供导出副本核对；不要通过其他程序直接覆盖同名附件。
- **传统 TXT 不保存样式**：`.txt` 本身只能承载纯文本；字号、颜色、列表、缩进、链接与批注依赖 `.jianmo.json`，不会自动加载，需要从菜单「打开…」手动选择；只改正文后请点击「更新配套文件」同步摘要。
- **单文件尾注可读但不可手改**：`.jianmo.txt` 用普通文本编辑器打开会看到尾部 JSON；删除版本头、尾注或改坏 `check`/JSON 会导致校验失败并锁定。需要纯正文请用纯文本导出；需要保留批注/排版请用「导出笺墨副本」。
- **Word 导出为轻量 OOXML**：只导出正文、基本字符格式、颜色/背景高亮、列表、首行缩进与链接；不包含批注、单文件版本头/尾注、页眉页脚、图片、表格、自定义页面设置或复杂样式。包含 XML 非法控制字符时导出会失败并提示。导出文件大小上限约 64 MB。
- **旧式内嵌批注**：正文中的 `〖原文｜批注：…〗` 与 `【批注：…】` 会被识别为只读批注卡片显示在侧栏；导出 Word 时会移除这些内嵌标记，只保留引用原文；原 TXT 不会被清理。
- **列表为单级**：当前仅支持项目符号与编号列表，不开放多级列表缩进格式。
- **颜色作用于选区**：字体颜色与背景颜色只应用于选中的文字，未选中文字不会修改整段。
- **字数统计只计中文**：英文字母、数字、标点不计入状态栏字数；非中文稿件的字数显示可能为 `0`。
- **标签页标题为静态字符串**：Orca 从 `contributes.customEditors[].title` 读取固定的编辑器标题，且没有运行时修改标题的帧 API。当前使用单一语言标题「笺墨」；如希望英文界面也显示英文名称，可在构建时把 manifest 的 `customEditors[0].title` 改为对应英文，或等待 Orca 支持本地化标题。
- **运行时无网络**：不加载 CDN、不发送遥测、不检查更新；所有脚本、图标与样式都在 `vendor/` 中随仓库提供。

## 常见问题

**Q：为什么按了 `Ctrl+S` 没有弹出 `.jianmo.json` 保存框？**
A：这是预期行为。传统 TXT 模式下，只有存在未保存的格式或批注修改（例如改过字号、颜色、列表、缩进或批注）时才会提示保存配套文件；只改正文时只静默保存原 TXT。若之前载入过配套文件，正文改动后页脚会出现「更新配套文件」按钮，点击即可同步新的摘要与批注位置；软盘主按钮与 `Ctrl+S` 走同一流程。

**Q：打开 `.jianmo.txt` 修改后关闭，再打开为什么显示“已恢复本机修改”？**
A：单文件稿件的修改会自动保存到本机插件私有存储，并按打开时完整文件内容的 SHA-256 绑定；再次打开相同内容会恢复本机修改。原附件/原文件没有被改写。换电脑、换 Orca 配置或清除插件数据后不会恢复，请用「导出笺墨副本」取回带修改的文件。

**Q：本机保存和「导出笺墨副本」有什么区别？**
A：本机保存写入插件私有存储，不产生新文件，也不回写原附件，仅当前电脑和当前 Orca 配置可见；「导出笺墨副本」会生成一份新的 `.jianmo.txt`（含正文、排版与批注），可备份、跨设备或交付他人。纯文本导出只包含正文，Word 导出不包含批注。

**Q：为什么 Word 文档里没有审稿批注？**
A：按设计，批注属于审稿信息，只保存在 `.jianmo.json` 或 `.jianmo.txt` 的数据尾注中，不进入 Word；导出的 Word 只包含被批注引用的原文与排版样式。单文件的版本头与数据尾注也不会进入 Word。

**Q：单文件稿件提示“稿件已在别处修改，已停止写入，请另存副本核对”怎么办？**
A：说明打开期间宿主报告内容已在别处变化，或保存时本机修订已过期。编辑器已停止覆盖并锁定写入；请从品牌菜单导出笺墨副本（或纯文本/Word）核对和保留当前内容，确认最新版本后再继续编辑，避免覆盖他人改动。

**Q：单文件稿件提示“单文件校验失败，仅供查看”是什么原因？**
A：版本头、尾部 JSON、`check` 校验值或格式/批注数据不合法，常见于手动改动了版本头、尾注或正文导致校验不一致，或文件传输损坏。编辑器会锁定为只读、不写入；请从原始交付件重新获取，或导出纯文本抢救可读正文。

**Q：点击正文里的绿色批注徽章会发生什么？**
A：会打开右侧标注栏并进入该批注的编辑状态；修改内容后点击「更新批注」保存，或取消/删除该批注。蓝色引文高亮与绿色徽章由独立的批注层绘制，不会插入或修改正文文本。

**Q：`examples/` 里的示例怎么用？**
A：直接打开 `examples/sample.jianmo.txt` 即可体验单文件稿件、字号排版、黄色高亮与两条行内批注；传统模式可打开 `examples/sample.txt`，再从品牌菜单「打开…」选择 `examples/sample.jianmo.json`。

**Q：为什么正文里有 `〖…｜批注：…〗` 这样的文字？**
A：这是旧版稿件中可能存在的内嵌批注写法，编辑器会解析并在侧栏以只读卡片显示，导出 Word 时会剔除标记只保留引用原文；原 TXT 文件不会被自动修改。需要清理时请手动编辑 TXT。

**Q：`.jianmo.json` / `.jianmo.txt` 可以手动改名吗？**
A：可以。传统 `.jianmo.json` 通过菜单「打开…」手动选择，建议与 TXT 保持相同主文件名；`.jianmo.txt` 按内容识别，不依赖文件名或目录。请不要手动修改文件内部的 `digest`、`check`、版本头或格式数据字段，否则会校验失败。

**Q：支持多级列表、图片、表格或自定义页面大小吗？**
A：不支持。当前范围是纯文本写稿与基础排版，列表为单级，Word 导出也不包含图片、表格与页面设置。

**Q：可以在其他浏览器或手机上单独运行吗？**
A：不行。`editor.html` 依赖 Orca 注入的文档、文件与存储 API；离开 Orca 后无法新建、保存或载入文件。

## 隐私与安全声明

- **本地运行，无网络访问**：插件不请求任何网络资源，不加载 CDN，不包含遥测、统计、广告、账号或更新检查；不收集、不上传任何稿件内容、批注或使用数据。所有脚本、样式、字体回退与图标均随仓库提供，第三方许可证见 `vendor/`。
- **最小权限**：`execution: sandboxed-ui`，仅申请 `storage:own`。插件不申请 shell、剪贴板读取、网络、任意文件系统或其他插件数据权限。
- **本机保存的数据**：`storage:own` 中保存自动换行偏好 `wordWrap`，以及 `.jianmo.txt` 单稿的本机保存/恢复记录 `draft.<内容哈希>`（包含当前正文、格式与批注）。这些记录保存在本机 Orca 配置目录的插件私有存储中，不随仓库、附件或导出文件分发；不会写入原附件。卸载插件或清除插件数据会删除这些记录，请先导出笺墨副本。
- **文件访问边界**：稿件读写全部经由 Orca 的文档会话与保存对话框完成；插件只处理用户主动打开或新建并交给它的文件，不扫描目录，不读取用户记忆、标注库或其他稿件。用户主动选择保存位置时，由 Orca 系统文件对话框完成写入。
- **本地偏好**：自动换行偏好同时写入当前窗口的 `localStorage`（键 `jianmo:wordWrap`）作为回退；不包含任何稿件内容。
- **敏感数据提醒**：`.jianmo.json` 与 `.jianmo.txt` 数据尾注含原文摘引、批注与链接目标，请与稿件同等保管；不要将真实稿件、配套文件或导出的 `.docx` 提交到本仓库（`.gitignore` 已排除常见稿件/单文件稿件/配套文件/凭据文件，但仍请提交前自行检查）。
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
- 修改清单或代码后，建议执行 `orca plugin validate .`、`orca plugin inspect .` 与 `orca plugin check .` 确认插件合法、权限未意外扩大且编辑器页面可加载。
- 欢迎提交 Issue 与 Pull Request；提交前请确认不包含个人稿件、本地绝对路径、账号信息或密钥。

### 仓库结构

```text
.
├── orca-plugin.json          Orca 插件清单（id、版本、权限、贡献点）
├── editor.html               编辑器页面结构（单文件、行内批注、页脚双字数）
├── editor.css                单排圆润工具栏、色板、行内批注层与响应式样式
├── editor.js                 编辑器主逻辑（格式、保存/恢复、查找、批注、导出入口）
├── lang.js                   简体中文 / 英文界面文案
├── model.js                  文本差分、换行保留、批注定位、SHA-256 摘要与旧批注读取
├── manuscript.js             `.jianmo.txt`（`jianmo/2`）单文件打包、解码与校验
├── note-layer.js             行内批注高亮与可点击徽章层（CSS Highlight API）
├── rich.js                   格式白名单、span 提取与 Word OOXML 生成
├── docx.js                   ZIP / DOCX 写入器
├── annotations.js            旧式内嵌批注解析与格式化工具
├── script-blocks.js          口播正文识别与全文字数/口播稿字数统计
├── images/editor-icon.png    插件与标签页图标
├── vendor/                   本地依赖（Quill、Lucide 图标及许可声明）
├── docs/                     格式说明、开发文档与截图占位
├── examples/                 合成示例稿件（传统 TXT + `.jianmo.json` 与单文件 `.jianmo.txt`）
├── CHANGELOG.md              版本变更记录
├── LICENSE                   MIT 许可证
├── .gitignore                忽略本地稿件、单文件稿件、配套文件与凭据
└── .gitattributes            文本与二进制属性
```

## 许可证

除非另有说明，本项目代码以 **MIT License** 发布（Copyright (c) 2026 Suyn），详见 [LICENSE](./LICENSE)。第三方组件（Quill、Lucide 等）适用其各自许可证，声明见 `vendor/` 目录。

## English Summary

**Orca Jianmo** (笺墨) is a local-first Chinese writing, formatting and review-annotation editor plugin for Orca, version `1.9.0`. It supports two draft models:

1. **Single-file `.jianmo.txt` (`jianmo/2`)**: a readable body with a version header (`【笺墨稿｜jianmo/2】`) and a data footer (`【笺墨排版】`) holding a checksum, formatting ranges and annotations. It is detected by content, not by directory or filename. Edits are auto-saved to the plugin's own storage (`draft.<sha256 of the exact input>`) and restored when the same file is reopened; the original attachment is never written back. Use **Export Orca Jianmo copy** from the brand menu to create a new `.jianmo.txt` for backup, cross-device transfer or delivery. Conflicting external edits lock writing and keep the UI available for exporting a comparison copy.
2. **Legacy TXT + `.jianmo.json` (`jianmo/1`)**: plain `.txt` stays plain; formatting, colors/highlights, links and annotations live in a companion JSON validated by a SHA-256 digest and loaded manually from the menu. When only the body changes after a companion was loaded, an "Update companion" action syncs the digest and note positions.

Formatting features include `10/12/14/16/18/24/32 pt` font sizes, bold/italic/strikethrough, text colors, background highlights, links, clear formatting, bullets, numbered lists, 2em first-line indent, word wrap, find & replace, and inline annotations: quoted text gets a blue highlight and clickable green note badges that open the note editor in the side panel (notes are never inserted into the body). The footer shows both **Total CJK** and **Spoken CJK** character counts (Chinese characters only; spoken count skips headings, cues, parentheticals and annotations). Word (`.docx`) export keeps typography, colors, highlights, lists, indents and links but excludes annotations and single-file metadata; plain text export contains the body only. The UI is a single-row rounded toolbar with Chinese/English labels; all assets are bundled locally and the plugin makes no network requests.

- **Install**: `orca plugin validate <dir>`, `orca plugin inspect <dir>`, then `orca plugin install <dir> --approve <fingerprint>` (or `orca plugin install bysuyn/orca-jianmo@v1.9.0 --approve <fingerprint>`); Orca `>= 1.4.248` required.
- **Permissions**: `execution: sandboxed-ui`; the only capability requested is `storage:own` (word-wrap preference plus local single-file recovery records). Documents are read and written only through Orca's document session and save dialogs; no filesystem scanning, telemetry, or remote code.
- **Privacy**: No network access, no analytics, no accounts or keys. Local recovery records and companion files contain manuscript text, quoted text, comments and link targets; treat them as sensitive and never commit real drafts or sidecars. Export a copy before uninstalling or clearing plugin data; local recovery is not synced across devices.
- **License**: MIT for project code; third-party notices (Quill 2.0.3 BSD-3-Clause, Lucide Static 0.468.0 ISC) are included under `vendor/`.
- **Version**: `1.9.0`. Repository: <https://github.com/bysuyn/orca-jianmo>. See `CHANGELOG.md` and `docs/` for details.
