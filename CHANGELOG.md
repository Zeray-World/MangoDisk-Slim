# 更新日志（CHANGELOG）

## 2026-12-25 · 低代价规则扩充、无效规则精简与真全选

> Windows 声明式规则由 373 条调整为 **326 条正式生效规则**（一级无感 66 / 二级常规 116 / 三级深度 144）。54 条无用旧规则完整移入备份目录，不物理销毁；全选按钮按用户要求改为真全选（含永久删除项），执行前风险确认弹窗作为兜底。

### 新增低代价规则（7 条，均通过全选代价验证）
- `dev.trae-cache`：Trae / Trae CN 纯 Chromium 渲染/GPU 缓存（二级 rebuild，推荐常规项，排除 ModularData 对话库、WebStorage 等）。
- `dev.trae-diagnostic-logs`：Trae / Trae CN 的 `logs` 下 30 天 `.log` 与 `.alaudalog`（一级无感）。
- `dev.qoder-diagnostic-logs`：`com.qoder.app.stable` 与 `com.qodercn.app.stable` 的 `logs` 下 30 天 `.log`（一级无感；本机实测数据根目录，Qoder 渲染缓存因无纯 Cache 目录边界未加）。
- `browser.qq-browser-cache`：`%localappdata%/Tencent/QQBrowser/User Data` 纯 Chromium 缓存（二级 rebuild）。
- `browser.cent-browser-cache`：`%localappdata%/CentBrowser/User Data` 纯 Chromium 缓存（二级 rebuild；主程序名同为 `chrome.exe`，不做进程门控以免误拦 Chrome，锁定文件自动跳过）。
- `dev.npm-diagnostic-logs`：npm `_logs` 下 30 天 `.log`（不含 `-timing.json`，一级无感）。
- `dev.gradle-diagnostic-logs`：`~/.gradle/daemon` 下 30 天 `.log`（Gradle 官方文档确认目录用途且自带 14 天清理机制，一级无感）。

### 淘汰并备份的 54 条旧 `cc.*` 规则
- **37 条死规则**：根目录全部在 `%SystemRoot%`/`%ProgramFiles%` 下、Core 解析即丢弃、永不扫描。
- **17 条补充淘汰**：AIM×2、MySpace IM、ooVoo、MusicMatch Jukebox、Zune、Google Calendar Sync、Picasa×4、iMesh、Xfire、GFWLive（`cc.game-explorer`）、Skype for Desktop（2025-05 退役）等停服条目；外加 `cc.daemon-tools-2`（实际删 `imagecatalog.xml` 镜像目录而非日志）与 `cc.windows-log-files-6`（一级默认勾选且无 `maxDepth`，本机实测会命中 `WebCache/V01.log` ESE 事务日志）。
- 所有 54 条原文件备份于 `旧版本备份/2026-12-25-无效与停用规则备份/` 并附 `manifest.json`（含原因与 SHA-256）及原 `rule-text.ts` 备份，同步移除对应文案。

### 边界收紧与去重
- **一级无感规则全部带 `fileOnly`**（新增 Rust 测试 `unnoticeable_rules_match_only_bounded_files` 防回归）；保留的旧 `cc.*` 一级规则全部补 `maxDepth`（≤3）并剔除非日志通配（`*.xml`/`*.bak`/`*.old` 等）。
- **11 条非纯日志一级规则降为三级 `permanent`**（`.dmp`/`*.pkg`/`*.xml`/非日志目录 `*.txt`）：不默认勾选、执行前风险确认。
- **97 条三级 `nameGlob`/`extensionIn` 旧规则补 `fileOnly`**，避免误删以 `.log` 等命名的目录。
- `dev.npm-cache` 匹配器排除 `_logs` 路径段；`dev.gradle-cache` 移除 `daemon` 根，与新增日志规则完全去重。
- 文案修正：`app.chatgpt-cache` 显示名改为「Codex 桌面端渲染缓存」（18 个根实测全在 Codex MSIX 包内，ID 不变以兼容测试）；`cc.windows-error-reporting` 写明含 `ReportQueue` 30 天前历史报告；README 中回收站「需重建」过时描述更正（代码统一分级表本就将回收站与旧系统安装定为 `permanent`）。

### 全选交互调整
- 「全选本页」（`eligibleForSelectAll`）改为**真全选**：勾选当前列表所有可选规则（含 `redownload`/`offline`/`permanent`），执行前风险汇总确认弹窗照常触发；保守选择请用「仅选无感项」。按钮 tooltip、单测与文档同步更新。

### 仅兼容 Windows：移出非 Windows 规则
- 移出并完整备份 `rules/filesystem/macos`（134 条）、`rules/filesystem/linux`（27 条）及仅支持 macOS 的 `project-artifacts/cocoapods.toml`（1 条），合计 **162 条非 Windows 规则**（原文件保存在 `旧版本备份/2026-12-25-非Windows规则精简备份/`）。此前 `build.rs` 会把它们全部嵌进 Windows EXE 并在每次构建与运行时加载校验；移出后嵌入规则库只剩 Windows 规则与 Windows 可用构建产物规则（共 356 个 TOML）。
- `rule-text.ts` 同步清理 95 条仅属于非 Windows 规则的孤立文案（保留 4 个 `special.xcode`/`macos` 兜底标签防止回退预览缺名）；相关跨平台测试改为仅断言 Windows 规则边界（保留 Windows 文件保护测试），移除 1 条纯 macOS 规则测试。全量核心测试 942 通过 / 0 失败。

### Bug 修复：「仅选无感项」勾选逻辑
- **位置**：`src/src/mini/result-stage.vue`（`selectTier`）与 `src/src/App.vue`（`selectMany`）。
- **触发条件**：① 先点「全选本页」（或手动勾选了深度清理项），再点「仅选无感项」；② 顶部等级筛选停留在「二级/三级」或筛选结果里无无感项时点击「仅选无感项」。
- **原后果**：① `selectMany` 只做增量添加，`仅选无感项` 不会取消已勾选的永久删除项，用户以为只剩无感项再点清理会造成误删；② 在等级筛选下 `rulesInTier(selectableListed, 1)` 算出空列表，按钮点击完全没反应。
- **最小改法**：`selectMany` 新增可选参数 `replace = false`（默认 `false` 不影响其他调用）；「仅选无感项」改为从 `selectableNowRules` 取一级项并以 `replace = true` 替换当前勾选；「选择常规项」逻辑保持不变。
- **验证结果**：node 复现脚本修复前复现两个问题（永久项 `STILL SELECTED`、筛选下选中数 `0`），修复后 3 项断言全部通过；前端 `node --test` 12/12 通过、`vue-tsc` 类型检查通过；已重新编译 Release EXE（`一键编译.bat` 退出码 0）。

### 编译脚本与自检工具修复
- 修复 `一键编译.bat` 文件本体为 UTF-8（且 LF 换行）却声明 `chcp 936` 导致中文 CMD 按 GBK 解析乱码、`goto` 标签错位误跳失败分支的问题：原文件备份至 `旧版本备份/一键编译-UTF8原版备份.bat`，批处理转为 GBK + CRLF。
- 新增 `规则自检工具/`（`check_rules.py` + `一键规则自检.bat` + `说明.md`）：纯 Python 标准库、只读、路径全相对，一键检查死规则、一级无感边界、文案双向一致与淘汰备份哈希。

## 2026-12-22 · 清理规则安全重构、三级清理与无感清理增强

> Windows 声明式规则最终 **373 条**：一级 · 无感清理 75 条（默认勾选，保留 ≥30 天）/ 二级 · 常规清理 117 条 / 三级 · 深度清理 181 条（执行前风险确认）。系统专用清理器与项目构建产物清理器保持不变。

### 新增

- **三级清理机制**：每条规则由 Rust 后端统一判定 `impact`（unnoticeable / rebuild / redownload / offline / permanent）与 `tier`（1 无感 / 2 常规 / 3 深度）；结果页新增等级筛选、`仅选无感项`、`选择常规项` 快捷选择，`全选本页` 永不勾选永久删除项。
- **清理前风险确认弹窗**：选中需要重新下载、影响离线使用或永久删除的项时，按影响分组列出项目与大小并写明后果；取消或按 Esc 不删除任何文件。
- **清理完成页按影响汇总**：区分无感清理 / 需要重建 / 需要重新下载 / 可能影响离线使用 / 永久删除 / 需关闭应用。
- **24 条保留 30 天的历史诊断日志无感规则**（仅匹配明确的日志/诊断文件，不清理设置、账号、数据库与聊天记录）：
  - WinGet 历史日志（`DiagOutputDir/WinGet-*.log`，只看第一层）、PowerToys 四个模块的 `Log_YYYY-MM-DD.log`；
  - 编辑器：VS Code、VS Code Insiders、Cursor、Windsurf、VSCodium；
  - 应用：微信、企业微信、QQ、腾讯会议、WPS、Discord、Zoom、OBS、网易云音乐、Codex 桌面端、Epic Games、Postman、Notion、Signal、GitMind、腾讯视频、优酷；
  - 原缓存规则同步移除对应日志根/后缀，同一文件只归属一个清理项（`app.electron-cache`、`dev.editor-cache` 不再混清日志与崩溃报告）。
- **自定义清理规则新增筛选条件**：文件名匹配、文件扩展名、修改时间（早于/最近 N 天）、是否扫描子目录、是否清理空目录、最小/最大大小、排除文件名、排除子目录；新规则采用保守默认值（只看第一层、`*.tmp`、早于 30 天、排除 `~$*`/`.git`/`node_modules`）；旧配置按原行为兼容加载；前后端双重校验；自定义规则固定为深度清理、永不默认勾选。
- 声明式匹配器新增 `fileOnly`（只匹配文件，避免误选目录）。

### 规则调整与安全修复

- **旧规则保留并分级**：253 条 `cc.*` 旧规则全部保留并按三级分类——49 条日志/诊断类归一级（追加 30 天保留期、默认勾选）、50 条缓存类归二级、154 条临时/下载/安装包/范围不明类归三级（宽泛/临时类追加 30 天门槛、需风险确认、不参与全选）；`cc.pdfcreator-4`、`cc.shareaza`、`cc.bearshare`、`cc.daemon-tools-2`、`cc.sublime-text`、`cc.nitro-pro-9-1` 等均归三级；`dev.copilot-cli-cache` 归三级（整根删除需确认）；`app.obs-diagnostic-cache` 归三级，仅 `profiler_data` 与 `crashes`（30 天），日志由 `app.obs-diagnostic-logs` 负责。
- **受保护目录过滤**：37 条根目录全部位于 `%SystemRoot%` / `%ProgramFiles%` 的旧规则保留在目录中供查阅，但 Core 在解析阶段过滤受保护根，不参与扫描、不计入可清理空间；6 条部分受保护的规则只保留可写根。声明式校验同时拒绝 Windows 规则声明系统保护根，扫描与执行边界一致。
- **Deno 本地数据保护**：`dev.package-manager-cache` 移除 `${local_app_data}/deno` 整根删除（含 local storage、历史与持久状态），只保留 Composer 与 vcpkg/archives。
- **崩溃转储**：`system.crash-dumps` 默认不勾选，只匹配 30 天前的 `.dmp`，目录内其他文件与近期转储保留，标记为永久删除并说明清理后无法再排查历史崩溃。
- **用户临时文件**：`system.user-temp` 保留期 3 → 7 天，只匹配常见临时扩展名，排除 `~$*` 与自动恢复/恢复/安装相关目录；Rust 在规则解析、扫描、执行三处校验 TEMP/TMP，指向用户目录、桌面/文档/下载等个人目录、盘符根、AppData/Roaming、Windows 非 Temp 子目录、Program Files、ProgramData、相对或 `..` 路径时自动跳过并记录原因；拒绝符号链接/目录联接根。
- **Windows 错误报告**：`system.error-reports` 保留期 7 → 30 天并移除 ReportQueue（不再清空待提交报告），只清当前用户已归档与 Temp 中 30 天前的文件。
- **开发工具缓存**：Maven 不再删除 `.m2/repository` 构件，只清 30 天前的 `.lastUpdated`/`.part`/锁/临时文件（保护本地私有构件）；Cargo 移除 `.cargo/git`；NuGet 不再包含 `~/.nuget/packages`；Gradle / pnpm / user-tool / package-manager / Cargo / NuGet 标记为“需要重新下载”；editor-cache 不再混清日志与崩溃报告。
- **显卡着色器与缩略图缓存**：DirectX / NVIDIA / AMD / Intel 着色器缓存与缩略图/图标缓存保留清理能力，归为“需重建”、默认不勾选，并说明首次启动变慢、游戏卡顿或缩略图重新生成。
- **校验强化**：`unnoticeable` 必须是安全规则、非整根删除且带 ≥7 天时间门槛；`default_selected` 仅允许无感清理项；影响等级与风险等级互相约束（`redownload` / `offline` / `permanent` 不能标为 safe）。

### 文档、验证与产物

- **截图与文档**：替换 `2.png`（完成页影响汇总）、`4.png`（三级清理列表），新增 `5.png`（风险确认弹窗）；同步更新 `README.md`、`使用说明.md`、规则中文文案（名称/说明/影响），并新增 `交付报告/01~06`。
- **测试**：`cargo test -p mangodisk-core --lib` 941 通过 / 0 失败（123 忽略）；前端 `node --test` 12 通过；`pnpm type-check` 与 `pnpm build:frontend` 通过。
- **编译**：Windows x64 Release 成功，单文件自包含（已内嵌 `WebView2Loader.dll`，不依赖外部第三方 DLL）；`MangoDisk-精简版.exe` 12,345,344 字节（原版 12,249,088，+96,256 字节 / +0.79%）；`一键编译.bat` 流程不变。
- **备份**：旧版 EXE 与 352 条原始规则备份在 `旧版本备份/`。

## 2026-12-21 · 修复缺少 WebView2Loader.dll 无法启动

- **问题**：MinGW（GNU）工具链下，`webview2-com-sys` 会动态链接 `WebView2Loader.dll`，导致 exe 单独拷到其他电脑上启动时弹出「找不到 WebView2Loader.dll，无法继续执行代码」——即使对方已安装 WebView2 运行时也会报错。
- **修复**：新增 `src/src-tauri/webview2_loader_shim.c`，由 `build.rs` 在 Windows GNU 构建时把 `webview2-com-sys` 自带的 x64 `WebView2Loader.dll` 内嵌进 exe，并编译转发层强制链接到 `WebView2Loader.dll` 导入库之前；程序首次启动时把加载器释放到 `%LOCALAPPDATA%\app.mangodisk.desktop\webview2\` 再转发 5 个加载器导出函数。MSVC 构建不受影响，仍走官方静态链接。
- **验证**：重新编译 `MangoDisk-精简版.exe`，导入表已不含 `WebView2Loader.dll`；实际启动窗口正常显示并创建 WebView2 进程。

## 2026-12-21 · 清理能力优化

> 核心卖点：清理能力大优化——在从未运行过本应用的重度开发者电脑上，一次扫描预计可清理出 **数 GB 到十几 GB** 空间（视已安装应用与缓存积累而定）。

### 清理规则

- **扩展 Electron 应用更新缓存规则（`app.electron-updater-cache`）**：在原有 GoWhisper、WeFlow、GitMind 基础上，纳入 Qoder、Qoder CN、LM Studio、WorkBuddy AI 四个应用的更新器暂存目录（`qoder-updater`、`qoder-cn-updater`、`lm-studio-updater`、`@genieworkbuddy-desktop-updater`），仍复用同一条规则，不新增重复项。
  - 仅清理已下载的更新安装包与失败尝试记录；不涉及应用本体、模型与用户数据，属可重建（recoverable）项，清理前需关闭对应应用。
  - 本机实测四个新增目录合计约 2.3 GB；配合现有 352 条规则，对重度开发者电脑预计可释放数 GB 至十几 GB。
- 同步更新规则界面说明文案（`rule-text.ts`）与规则验证记录。

### 验证

- `pnpm test:rules` 3 项通过。
- `cargo test -p mangodisk-core --lib declarative_schema` 15 项通过。
- 已重新编译 `MangoDisk-精简版.exe`。

## 2026-12-19 · 大更新

> 本次是一次大更新：修复了误删 DeepSeek Harness（DSH）构建产物的问题，把原版被精简掉的「删文件类」功能重新加回，并完成了一批体积、健壮性与清理性能优化。

### 安全与 Bug 修复

- **修复误删 DeepSeek Harness（DSH）构建产物**
  - 问题：`project.node-build-artifacts`（Node.js 构建产物）只凭 `package.json` 就把 `DSH_Desktop\resources\app` 误判成普通 Node 项目，删掉了 asar 解包目录里的 `node_modules`，导致 DeepSeek Harness 无法启动。
  - 修复：在项目根发现、候选收集与执行前校验三处加入 DSH / 打包 Electron 应用保护。命中 `package.json` 的 `@deepseek-ai/dsh*` 名称或 `dshDesktopAppId`、`dshBuildCommit` 等字段，路径包含 `DSH_Desktop`、`.dsh`、`dshpurge`，或位于带 `app.asar` 的 `resources` 目录下的项目根一律跳过；`app.dshpurge-prev*` 备份目录与 `resources\app\dsh\node_modules` 同样受保护。
  - 验证：新增回归测试，DSH 形态目录不会进入清理计划，普通 Node 项目仍正常识别。

### 加回的删文件功能（保持精简风格）

在 420×420 主界面新增 5 个入口，只加回原版的「删文件类」功能，不引入启动项、系统优化、系统维护、AI、托盘、悬浮窗、多语言等多余模块：

- **大文件清理**：按最小体积（100 MB / 500 MB / 1 GB）与快速/完整模式扫描，勾选后永久删除。
- **重复文件清理**：按最小大小扫描精确重复文件，按组展开查看每个副本，默认每组保留一份，支持分页加载更多与永久删除。
- **磁盘空间分析**：分析系统盘占用，逐层进入目录查看，受系统保护的条目禁止勾选，支持批量永久删除。
- **隐私清理**：扫描浏览记录、Cookie、剪贴板等使用痕迹，确认后清理；需要关闭浏览器时先尝试正常关闭再强制关闭。
- **应用卸载与残留清理**：扫描已安装应用并卸载（先关闭运行中的程序，再清理关联残留），以及单独扫描并清理卸载残留。

### 性能与体积优化

- **裁剪未使用的 AI 模块**：`mangodisk-core` 增加 `ai` feature（默认关闭），不再把 `reqwest`/TLS 栈编进精简版。
- **发布构建配置**：新增 release profile（`opt-level = "s"`、thin LTO、`codegen-units = 1`、`strip = true`、`panic = "abort"`），减小 exe 体积。
- **清理执行并行**：根目录互不重叠、且无进程门控/源选择的规则使用最多 3 个线程并行删除；进程门控与重叠规则仍保持串行。
- **扫描按卷分组调度**：不同磁盘各自使用自己的并发度，慢盘不再拖累整份扫描计划。
- **进度事件裁剪**：清理进度不再序列化前端未使用的逐规则结果与统计字段，减小 IPC 负载。
- **预测量并行**：dry-run / 源选择场景的清理前测量改为并行执行。
- **进程门控重查降频**：删除过程中的进程重查间隔由 1 秒放宽到 2 秒，减少长清理时的进程枚举开销。

### 健壮性与前端优化

- 自定义清理规则保存改为原子替换，避免崩溃时丢失配置。
- `validate_custom_root` 与 `read_icon_data_url` 改为异步执行，慢盘/网络盘不再阻塞主线程。
- Star 提醒主记录写入成功时不再重复写镜像文件。
- 清理进度百分比改为「字节进度 + 规则进度」混合口径，减少卡在 99% 的观感问题。
- 自定义图标并行读取；结果页与主界面管理员判断改用 `Set` 查找。
- 扫描后仅在内置清单发生变化时才重写 `custom-rules.json`。
- 更新过时注释与文档描述。

### 工程化与文档

- `一键编译.bat` 支持没有 `C:\mdtool` 时回退到 PATH 上的 Rust/GCC，工具与构建目录改放用户目录，不再依赖写 C 盘根目录。
- 新增 `tests/rule-text.test.ts`，校验清理规则文案与 TOML 规则 ID 双向一致。
- 修复 `使用说明.md` 中「清理后自动退出」的过时描述，删除重复的变更记录段落。
