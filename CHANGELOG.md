# 更新日志（CHANGELOG）

## 2026-12-22 · 文档更新：更新界面截图（2.png / 4.png，新增 5.png）

- **替换 `2.png`**：清理完成页——新增按影响类型汇总标签（无感清理 / 需要重建 / 需要重新下载 / 永久删除），并保留失败项展开说明。
- **替换 `4.png`**：清理列表页——展示三级筛选（一级 · 无感清理 / 二级 · 常规清理 / 三级 · 深度清理）、`仅选无感项` / `选择常规项` / `全选本页` 快捷选择与逐行影响标签（无感 / 需重建 / 需要重新下载 / 永久删除 / 需关闭应用）。
- **新增 `5.png`**：清理前风险确认弹窗——按影响分组列出待清理项与大小，取消或按 Esc 不会删除任何文件。
- 同步更新 `README.md` 截图章节说明与项目目录树（`1.png  2.png  3.png  4.png  5.png`）。

## 2026-12-22 · 补充：恢复旧版清理规则并纳入 1 / 2 / 3 级分类

> 按后续要求，把第一轮安全重构中停用/移除的旧版清理项重新加回，并分类到现行三级清理体系；最终 Windows 声明式规则 **373 条**（一级无感 75 / 二级常规 117 / 三级深度 181）。

### 恢复范围

- **253 条 `cc.*` 规则全部恢复**（原 ID、原根目录、原匹配器保留），按新标准分级：
  - **一级 · 无感清理 49 条**：原日志/诊断类（根目录在 Log/Logs/Reports/Crash 且带明确文件名/扩展名门槛）→ 匹配器追加 `olderThan 30`（保留最近 30 天），`risk=safe`、`default_selected=true`、`impact=unnoticeable`。
  - **二级 · 常规清理 50 条**：原缓存类（根目录含 cache/thumb 等缓存语义或仅匹配缓存文件名）→ 保留原缓存范围，`impact=rebuild`、`risk=safe`、`default_selected=false`、`recommended_selected=true`（可用「选择常规项」勾选）。
  - **三级 · 深度清理 154 条**：Temp/Spool/Download/Package Cache/Index 等临时或范围不明、任意文件匹配、无文件门槛、根目录不全在受保护目录但风险较高的规则 → `impact=permanent`、`risk=recoverable`、不默认勾选、不参与「全选本页」，执行前必须风险确认；其中宽泛/临时/下载类追加 `olderThan 30`（只删 30 天前文件）。`cc.pdfcreator-4`、`cc.shareaza`、`cc.bearshare`、`cc.daemon-tools-2`、`cc.nitro-pro-9-1`、`cc.sublime-text` 等均归三级并保留 30 天门槛。
  - 另有 **37 条**旧规则根目录全部位于 `%SystemRoot%`/`%ProgramFiles%`：保留在规则目录供查阅，但 Core 在解析阶段过滤受保护根（`is_windows_protected_install_root`），有效根为空，不参与扫描、不计入可清理空间（测试断言编译后不存在任何受保护根）。
- **`dev.copilot-cli-cache` 恢复**：归三级（整根删除 `LocalAppData/copilot`，需明确确认）。
- **`app.obs-diagnostic-cache` 恢复为三级**：仅包含 `profiler_data` 与 `crashes`（保留期 30 天），日志继续由一级的 `app.obs-diagnostic-logs` 负责，避免同一文件双重归属。
- `app.wecom-diagnostic-cache` / `app.wps-diagnostic-cache` / `app.zoom-diagnostic-cache` 三条原日志规则已由同路径、更严格的 `app.*-diagnostic-logs` 承接，不重复建立规则。

### 保留的安全边界

- 第一轮修复不回退：Deno 本地数据不再整根删除；崩溃转储仅 30 天前 `.dmp` 且默认不勾选；TEMP/TMP 三处安全校验；WER ReportQueue 保留；开发工具 Maven/Cargo/NuGet 收紧；着色器/缩略图非默认；自定义规则保守默认与风险确认；全选不勾永久删除项。
- 恢复规则的验证说明如实写为 “Restored legacy rule …”，不再使用原通用模板措辞；界面中文文案按等级重写（一级说明保留 30 天、二级说明可重建、三级说明不可恢复且需确认）。

### 验证与产物（最终）

- 规则总数：**373 条**（一级 75 / 二级 117 / 三级 181，默认勾选 75 条全部为无感清理）；分类明细见 `交付报告/06_旧规则恢复与三级分类.md`。
- Rust：`cargo test -p mangodisk-core --lib` **941 通过 / 0 失败**（123 忽略），含恢复后的目录断言（253 条 cc.* 回归、受保护根过滤、三级分类、时间门槛、默认勾选约束）。
- 前端：`node --test` 12 通过；`pnpm type-check` 通过；`pnpm build:frontend` 通过（JS 353.18 kB / gzip 85.16 kB）。
- Release 重新编译成功：`MangoDisk-精简版.exe` **12,345,344 字节**（原版 12,249,088 字节，+96,256 字节 / +0.79%）。
- 旧版 EXE 与 352 条原始规则仍备份在 `旧版本备份/`。

## 2026-12-22 · 清理规则安全性重构 + 无感清理增强 + 三级清理机制

> 注：本条为第一轮安全重构记录（当时规则 352 → 118）；随后已按用户要求恢复旧规则并按 1/2/3 级分类，**最终口径以上一条「2026-12-22 · 补充」为准（373 条）**。
>
> 以用户数据安全为最高优先级，对 Windows 清理规则目录做了一次系统性重构；Windows 声明式规则 352 → 118 条（无感 26 / 常规 67 / 深度 25），另保留系统专用清理器与项目构建产物清理器不变。

### 安全修复

- **Deno 本地数据保护**：`dev.package-manager-cache` 移除 `${local_app_data}/deno` 整根删除（该目录含 local storage、history 等持久化状态），只保留 Composer 与 vcpkg/archives，版本 3、中文说明与验证依据同步更新。
- **崩溃转储**：`system.crash-dumps` 默认不勾选、仅匹配 30 天前的 `.dmp` 文件，目录内其他文件与近期转储保留；标记为永久删除并提示清理后无法排查历史崩溃。系统级 `cc.memory-dumps-1/2`（受保护根目录）停用。
- **用户临时文件**：`system.user-temp` 保留期 3 天 → 7 天，改为只匹配常见临时扩展名并排除 `~$*` 与自动恢复/恢复/安装相关目录；新增 Rust 侧 `TempRootEnvironment` 安全策略（解析、扫描、执行三处校验），TEMP/TMP 指向用户目录、桌面/文档/下载等个人目录、盘符根、AppData/Roaming、Windows 非 Temp 子目录、Program Files、ProgramData 或相对/`..` 路径时自动跳过并记录原因；拒绝符号链接/目录联接根。
- **Windows 错误报告**：`system.error-reports` 保留期 7 → 30 天，移除 ReportQueue（不再清空待提交报告）；停用机器级 `cc.windows-error-reporting` 避免重复统计与权限问题。
- **开发工具数据**：`dev.maven-cache` 不再整根删除 `.m2/repository`，只清 30 天前的失败下载标记；`dev.cargo-cache` 移除 `.cargo/git`；`dev.nuget-cache` 移除 `~/.nuget/packages`；Gradle/pnpm/user-tool/package-manager/Cargo/NuGet 标记为“需要重新下载”；`dev.editor-cache` 移除日志与崩溃报告；未经验证的 `dev.copilot-cli-cache` 停用。
- **显卡着色器与缩略图缓存**：保留清理能力，改为“需重建”、默认不勾选，界面明确说明首次启动变慢/着色器重编译。
- **`cc.*` 旧规则全面停用**：253 条全部移出生产目录并在 `交付报告/01_规则变更统计与清单.md` 留存逐条原因（37 条根目录全在 `%SystemRoot%`/`%ProgramFiles%` 属无效规则、6 条部分受保护、20 条整树任意文件、42 条第一层任意文件、统一模板化验证说明）；重点复查的 `cc.pdfcreator-4`、`cc.shareaza`、`cc.bearshare`、`cc.daemon-tools-2`、`cc.windows-log-files-6`、`cc.java-1`、`cc.steam`、`cc.sublime-text`、`cc.nitro-pro-9-1` 均已说明具体风险。原文件备份在 `旧版本备份/规则备份-原版windows规则/`。
- **全选安全**：Rust 后端为每条规则统一判定 `impact` 与 `tier`；前端“全选本页”永不勾选永久删除项；新增“仅选无感项”“选择常规项”与等级筛选；执行前对“需要重新下载/可能影响离线使用/永久删除”弹出风险汇总确认，取消不删除任何文件。
- **自定义清理规则**：新增文件名匹配、扩展名、修改时间与保留天数、是否扫描子目录、是否清理空目录、最小/最大大小、排除文件名、排除子目录；新建规则采用保守默认值（第一层、`*.tmp`、早于 30 天、排除 `~$*`/`.git`/`node_modules`）；旧配置按原语义兼容加载；前后端双重校验；自定义规则固定为深度清理且永不自动勾选。
- **声明式校验强化**：`unnoticeable` 必须安全、非整根删除且带 ≥7 天时间门槛；`default_selected` 仅允许无感项；Windows 规则不得声明 `${system_root}`/`${program_files}` 根（扫描与执行边界一致）；新增 `fileOnly` 匹配器。

### 新增无感清理能力（24 条规则，均保留 30 天）

- WinGet 历史日志（`DiagOutputDir/WinGet-*.log`，仅第一层）、PowerToys 四个模块的日期日志（`Log_YYYY-MM-DD.log`）。
- 编辑器历史日志：VS Code、VS Code Insiders、Cursor、Windsurf、VSCodium。
- 应用历史日志：微信、企业微信、QQ、腾讯会议、WPS、Discord、Zoom、OBS、网易云音乐、Codex 桌面端、Epic Games、Postman、Notion、Signal、GitMind、腾讯视频、优酷。
- 从原缓存规则中移除对应日志根目录/后缀，确保同一文件只归属一个清理项；`app.electron-cache`、`dev.editor-cache` 不再混清日志与崩溃报告。

### 三级清理与结果展示

- 一级 无感清理（26 条，自动勾选）/ 二级 常规清理（67 条，可一键“选择常规项”）/ 三级 深度清理（25 条，需风险确认；永久删除项只能逐项勾选）。
- 清理结果页按“无感清理 / 需要重建 / 需要重新下载 / 可能影响离线使用 / 永久删除 / 需关闭应用”分类汇总。

### 验证与产物

- `cargo test -p mangodisk-core --lib`：941 通过、0 失败（含新增规则目录边界、临时目录策略、影响等级校验、时间边界、自定义过滤、诊断日志保近期文件等测试）。
- 前端：`pnpm type-check` 通过；`node --test` 12 项通过（rule-text 3、close-apps 3、star-reminder 3、cleanup-impact 3）；`pnpm build:frontend` 通过。
- Windows x64 Release 编译成功：`MangoDisk-精简版.exe` 12,090,880 字节，旧版 12,249,088 字节（-158,208 字节，约 -1.29%）；旧 EXE 已备份为 `旧版本备份/MangoDisk-精简版-原版-2026-12-21.exe`。
- `一键编译.bat` 构建流程保持不变，仍可直接使用。
- 交付报告见 `交付报告/`（统计与清单、安全修复、无感清单、测试结果、已完成与待验证项目）。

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
