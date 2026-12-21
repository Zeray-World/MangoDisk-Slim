# 更新日志（CHANGELOG）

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
