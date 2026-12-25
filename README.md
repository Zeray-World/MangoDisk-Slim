<h1 align="center">MangoDisk Slim</h1>

<p align="center">
  <b>MangoDisk</b>, stripped down to deleting files: <b>deep cleanup + 5 delete-file tools</b> in one compact window
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-2563eb?logo=windows&logoColor=white">
  <img alt="Tauri" src="https://img.shields.io/badge/Tauri-2-24c8db?logo=tauri&logoColor=white">
  <img alt="Rust" src="https://img.shields.io/badge/core-Rust-b7410e?logo=rust&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/License-GPL--3.0-blue">
</p>

> ## ⚠️ This is a derivative work, not an original project
>
> This project is based on **[harry0703/MangoDisk](https://github.com/harry0703/MangoDisk)** by harry0703, licensed GPL-3.0.
> I removed most of the functionality and rebuilt the UI. The cleanup engine is the upstream Rust code with small reliability fixes. After the **2026-12-25 low-cost rules pass**, the Windows catalog ships **326 active declarative rules** classified into three tiers: **66 unnoticeable** (default-selected, `fileOnly` + 7–30 day retention), **116 rebuild**, and **144 deep-clean** (`redownload` / `offline` / `permanent`, explicit risk confirmation). Of the 253 legacy `cc.*` rules, **199 remain active** (all tier-1 entries tightened with `fileOnly` and depth limits, 11 non-log artifact rules demoted to tier 3) and **54 useless rules were retired to backup** (`旧版本备份/2026-12-25-无效与停用规则备份/`): 37 never-scanned protected-root rules, discontinued software (AIM, Picasa, Zune, Yahoo/ooVoo 等), and rules with unsafe targets such as WebCache ESE transaction logs. Seven low-cost rules were added after path/cost verification (Trae cache & logs, Qoder logs, QQ Browser cache, Cent Browser cache, npm & Gradle logs). "全选本页" is now a true select-all (selects permanent items too, still gated by the pre-clean risk confirmation). See `交付报告/` for the full audit.
>
> As required by GPL-3.0: the full source is provided here, the original author's attribution is preserved, and it is distributed under GPL-3.0 as well.
> **Thanks to harry0703 for the excellent original work.**

---

## What's new in this release

- **低代价清理扩充 + 规则精简 + 真全选（2026-12-25）** — 按“用户会直接全选删掉”的前提验证候选规则：新增 **7 条低代价规则**（Trae / Trae CN 渲染缓存与 30 天日志、Qoder / Qoder CN 30 天日志、QQ 浏览器与百分浏览器缓存、npm `_logs` 与 Gradle `daemon` 30 天日志）；淘汰 **54 条无效规则并完整备份**（37 条永不扫描的系统保护根死规则、停服软件条目，以及会误伤 WebCache 事务日志的 `cc.windows-log-files-6` 等）；所有一级无感规则强制 `fileOnly` 与深度上限，11 条匹配 `*.dmp`/`*.xml`/`*.pkg` 的非纯日志项降为三级；`dev.npm-cache` 排除 `_logs`、`dev.gradle-cache` 剥离 `daemon` 避免与日志项重叠；**「全选本页」改为真全选**（含永久删除项，执行前仍有风险确认弹窗，保守用户可点「仅选无感项」）。正式规则总数 **326 条**（一级 66 / 二级 116 / 三级 144）。

- **清理规则安全性重构 + 旧规则恢复分级（2026-12-22）** — 修复 Deno 本地数据误删、崩溃转储无期限全删、TEMP/TMP 环境变量异常、WER 队列被清空、开发工具私有构件风险；新增三级清理（无感 / 常规 / 深度）、执行前风险确认、全选保护、自定义规则过滤项，以及 24 条保留 30 天的历史诊断日志规则（WinGet、PowerToys、VS Code/Cursor/Windsurf/VSCodium、微信、企业微信、QQ、腾讯会议、WPS、Discord、Zoom、OBS、网易云音乐、Codex 桌面端、Epic 等）。随后按用户要求把第一轮停用的 253 条旧 `cc.*` 规则与 2 条旧规则加回并分级：最终 **373 条**（一级无感 75 / 二级常规 117 / 三级深度 181），恢复项分别追加 30 天保留期或归入需确认的三级，系统受保护根目录在扫描前过滤。详见 [CHANGELOG.md](CHANGELOG.md) 与 `交付报告/`。
- **清理能力优化（2026-12-21）** — Electron 更新缓存规则扩展至 **Qoder、Qoder CN、LM Studio 与 WorkBuddy AI**（并保留原有 GoWhisper / WeFlow / GitMind），仍复用同一条规则、不新增重复项。只清理已下载的更新安装包与失败尝试记录，不动应用本体与用户数据。对于从未运行过本应用的重度开发者电脑，一次扫描预计可清理 **数 GB 至十几 GB** 空间（视已安装应用与缓存积累而定）。
- **大更新（2026-12-19）** — see [CHANGELOG.md](CHANGELOG.md) for the full list:
  - **DeepSeek Harness (DSH) protection** — fixed the false positive where `project.node-build-artifacts` treated `DSH_Desktop\resources\app` as an ordinary Node project and deleted its bundled `node_modules`. DSH package identity, `.dsh` / `DSH_Desktop` paths, `app.dshpurge-*` backups and unpacked Electron `resources/app` directories are now protected before any artifact is planned or deleted.
  - **Five delete-file pages restored** — 大文件清理 (large files), 重复文件清理 (duplicates), 磁盘空间分析 (disk space analysis), 隐私清理 (privacy cleanup) and 应用卸载与残留清理 (app uninstall + leftovers) are back as compact pages from the idle screen; nothing unrelated (startup, system tuning, AI, tray, etc.) was added.
  - **Performance and size** — unused AI/HTTP stack excluded from the build, release LTO/strip profile, bounded parallel cleanup for independent roots, per-volume scan scheduling, leaner progress payloads, plus robustness fixes (atomic custom-rule saves, async path/icon commands, single-write star reminder).
- **Much bigger cleanup coverage** — built on MangoDisk stripped down to cleanup only, this release adds **253 new deletion paths**: 13 system and 240 application rules covering caches, logs, temporary files, crash dumps and diagnostic reports across Windows and common applications. Every rule is declarative and file-only: cookies, passwords, browsing history, sessions, databases and user documents are excluded.
- **Beginner-friendly close-app checklist** — if selected cleanup rules are blocked by running applications, clicking clean opens a simple checklist instead of a scary prompt. Each app is shown with its icon, process names and related cleanup items and is ticked by default; beginners can just hit **关闭所选并清理** to close the ticked apps and clean in one click, tap **全部不选** to keep everything, or untick one app to keep only that program running while its related items are skipped. Ticked apps are closed gracefully first, then force-closed only if they stay open.
- **Star reminder** — on the 3rd, 20th and 100th launch a small square card (using the `1.ico` beside the exe) shows how many times the app has been opened and invites you to star the repository. **下次再说** dismisses it for now, **点过啦** stops it permanently, and **现在就去点** opens the project page in your default browser and stops future reminders. The launch count lives in `启动次数.json` next to the exe and is never uploaded.

---

## Screenshots

![Idle screen](1.png)

A 420×420 window. One big orange button. That's it. Just scan, tick, clean — and with this release, plenty of extra cleanup paths plus a checklist that makes closing blocking apps and cleaning everything a one-click job.

![Scan results](3.png)

Widens automatically after scanning: categories with sizes on the left, a checkable list on the right, expand a row for details.

![Tiered cleanup list](4.png)

Results are classified into three tiers — **一级 · 无感清理** / **二级 · 常规清理** / **三级 · 深度清理** — with a tier filter and quick actions (`仅选无感项`, `选择常规项`, `全选本页` — true select-all, which ticks every selectable item on the current list including permanent-deletion items, gated by the pre-clean risk confirmation). Every row carries an impact chip: 无感 / 需重建 / 需要重新下载 / 可能影响离线使用 / 永久删除, plus 需关闭应用 or 需管理员 when relevant.

![Risk confirmation](5.png)

Anything irreversible or costly (re-download, offline impact, permanent deletion) is summarized before execution: items are grouped by impact with their sizes, and **取消 / Esc deletes nothing**.

![Cleanup complete](2.png)

Stays on the completion page with how much was freed and how many files were deleted; the outcome is grouped by impact (无感清理 / 需要重建 / 需要重新下载 / 可能影响离线使用 / 永久删除 / 需关闭应用) and failures can be expanded for detail.

---

## What it does

The original MangoDisk is a full toolkit — 10+ feature pages and 11 languages. This fork keeps only what deletes files: **find it, tick it, delete it.**

So this version:

- **Delete-file focused, then expanded** — starting from MangoDisk stripped down to cleanup only, this version adds a large set of new deletion paths (352 Windows rules in total), brings back only the file-deleting pages (large files, duplicates, disk space analysis, privacy cleanup, app uninstall + leftovers) as compact pages from the idle screen, and keeps startup items, system optimization, system maintenance, AI explanations, tray and floating windows out so the app stays slim
- **Rebuilt UI** — from a resizable 1280×800 multi-page app down to a small 420×420 window, with a beginner-friendly tick-list dialog for closing running apps and an optional star reminder
- **Simplified Chinese only** — the other 10 languages are removed
- **Upstream engine, fixed where it hurt** — the Rust backend is still the original cleanup engine; fixes cover junction/symlink handling, skipping locked files instead of aborting a whole rule, detecting running programs inside build output, and closing blocking applications before cleaning
- **Bigger Windows rule library** — all 99 upstream Windows rules plus 253 new rules rewritten as narrow declarative TOML (cache / log / temp / crash-dump / diagnostic paths only)

| | Original | Slim |
|---|---|---|
| Window | 1280×800, resizable | 420×420, grows to 880×560 after scanning |
| Feature pages | 10+ | 1 + 5 delete-file pages |
| Frontend files | 250+ | 30 |
| Frontend bundle | several MB | ~450 KB |
| Languages | 11 | Simplified Chinese only |
| Cleanup engine | Rust | upstream Rust + reliability fixes |
| Cleanup rules | 99 Windows rules | **326 active Windows rules** (66 unnoticeable / 116 rebuild / 144 deep; 54 legacy `cc.*` useless rules retired to backup) |
| Blocking-app handling | external flow | in-app checklist, per-app opt-out |
| Tray / floating window / auto-update | yes | no |

---

## Usage

1. **Double-click `MangoDisk-SLIM.exe`** — a 420×420 window appears (repeated double-clicks won't open a second instance). The prebuilt binary is published on the [Releases](https://github.com/Zeray-World/MangoDisk-Slim/releases) page — it is not stored in this repository; to build it yourself, see [Building from source](#building-from-source). Keep `1.ico` in the same folder so the reminder card can show its icon.
2. Click the big orange **立即扫描** (Scan now) button, or press Enter
3. The window widens: categories on the left, a checkable list on the right
   - Only **safe items** are checked by default; rows tagged "需重建" (needs rebuild) or "需关闭应用" (close the app first) start unchecked
   - **Clicking a row's text expands its description and does not change the checkbox**; tick the box on the left to select
4. Click **清理选中项** (Clean selected) at the bottom right
   - If a selected rule is blocked by a running application, a **close-app checklist** appears: each affected app is shown with its process name and related cleanup items, all ticked by default. Untick an app you want to keep — its related rules are skipped this run, and everything else still gets cleaned. Confirmed apps are asked to exit gracefully first, then force-closed only if needed
   - Cleaning finishes on the completion page — click 关闭 (Close), or press Esc, or click ✕ to exit

### Keyboard

| Key | Action |
|---|---|
| `Enter` | Start scanning (idle screen only) |
| `Esc` | While scanning = cancel scan; while cleaning = stop cleaning; in the close-app checklist = go back without cleaning; while idle = close the window |

### The three icons in the top right

| Icon | Action |
|---|---|
| Shield | Restart as administrator (raises UAC). Elevation is required to clean system-level junk; the icon turns orange once you're elevated |
| — | Minimize |
| ✕ | Close |

### Custom cleanup targets

At the bottom of the idle screen there's **自定义清理内容** (custom cleanup targets): add directories you want cleaned (game caches, project temp files, etc.) and every scan will include them alongside the built-in rules. Up to 15 paths, each with a configurable icon and an optional "requires administrator" flag.

### Star reminder

The app counts launches in `启动次数.json` beside the executable. On the 3rd, 20th and 100th launch it shows a square reminder card with the icon from `1.ico`, the project link, and three choices:

| Button | Effect |
|---|---|
| 下次再说 | Dismiss this time; later milestones still remind you |
| 点过啦 | Never remind again (`"starred": true` in `启动次数.json`) |
| 现在就去点 | Open the project page in your default browser and never remind again |

Pressing `Esc` is the same as 下次再说. Nothing is uploaded; if the program folder is read-only the counter temporarily falls back to `%LOCALAPPDATA%\app.mangodisk.desktop\star-reminder-launch-count.json` and merges back when writable.

---

## The numbers aren't moving — is it frozen?

Not necessarily. Two situations look like a hang:

1. **Emptying the Recycle Bin.** This calls Windows' own empty-bin API, which **reports no progress and cannot be interrupted mid-way**; a 6 GB bin typically takes 1–3 minutes. The UI says so explicitly. Pressing cancel won't take effect until it finishes — that's the OS API, not a frozen app.
2. **A rule containing tens of thousands of small files.** Progress refreshes every 500 ms, but with that many files the counter appears to crawl.

**How to tell "slow" from "actually frozen"**: check whether `MangoDisk-SLIM.exe` shows disk I/O in Task Manager. I/O means it's working; CPU at 0% and disk at 0 for more than five minutes means it's genuinely stuck.

**To avoid the slow step**: untick the Recycle Bin row on the results page before cleaning — everything else still gets cleaned.

---

## Known limitations

- **Closing apps is always explicit and reversible per app.** All affected apps are ticked by default in the checklist; untick an app you want to keep and its rules are skipped for this run. Files that remain locked for other reasons are skipped and reported on the completion page rather than causing an error
- **File cleanup only.** Registry cleaning, browser cookies/history/passwords, session data, cloud placeholders, and special/registry/script cleaners are intentionally not ported; the added rules only target cache, log, temporary, crash-dump and diagnostic files
- **「全选本页」是真全选，会连永久删除项一起勾上。** 回收站、旧 Windows 安装、崩溃转储、归档会话等标为「永久删除」，执行前会统一弹出风险确认汇总；想只清无负担项请点「仅选无感项」
- **Windows only.** The original supports macOS and Linux; only Windows was built and tested here
- **The UI is Simplified Chinese only**, with no localization layer

---

## Building from source

### Requirements

| Item | Requirement |
|---|---|
| OS | Windows 10 / 11 |
| Rust | stable toolchain with the `x86_64-pc-windows-msvc` target |
| Node.js | 18+, using pnpm |
| Other | Visual Studio Build Tools (C++ workload) |

### Build

Double-click **`一键编译.bat`** in the project root. The script:

1. Copies the source to a **pure-ASCII path** (`C:/mdsrc`) before building
   — Rust's build toolchain handles non-ASCII paths poorly
2. Builds the frontend (Vite) and the Rust backend
3. Copies the resulting exe back to this folder

### Changing the icon

The icon master is **`src/script.ico`**. Rename your `.ico` to `script.ico`, overwrite it, and re-run `一键编译.bat` — **no code changes needed**.

A **multi-size ico** (16/24/32/48/64/128/256) is recommended so the taskbar, desktop, and other placements all stay sharp.

---

## Project layout

```
MangoDisk-Slim/
├── 一键编译.bat             Rebuild script — double-click after editing code
├── 使用说明.md              Detailed Chinese usage notes and change log
├── 1.ico                   Reminder card icon (ship next to the exe)
├── 1.png  2.png  3.png  4.png  5.png   Screenshots
├── LICENSE                 GPL-3.0
├── README.md               This file
└── src/
    ├── script.ico          Icon master
    ├── src/                Frontend (Vue 3 + TypeScript)
    │   ├── App.vue         State machine: idle / scanning / results / cleaning / done
    │   └── mini/           UI components (14 files)
    └── src-tauri/          Rust backend
        ├── src/            Tauri commands (cleanup, custom rules, window, star reminder)
        ├── crates/         mangodisk-core (cleanup engine) + platform layer
        │   └── mangodisk-core/rules/filesystem/windows/
        │       ├── system/         system rules, including new cc.* rules
        │       ├── application/    app rules, including new cc.* rules
        │       ├── browser/        browser cache rules
        │       └── development/    developer tool rules
        └── tauri.conf.json Window setup (420×420, borderless, fixed size)
```

---

## License

**GPL-3.0**. This project is a derivative of [harry0703/MangoDisk](https://github.com/harry0703/MangoDisk) and is therefore bound by GPL-3.0:

- ✅ Personal use, modification, self-built binaries: unrestricted
- ✅ Redistribution (including modified binaries): allowed, but you **must ship the source**, keep the GPL-3.0 license, and preserve the original author's attribution
- ❌ No closed-source distribution, and no commercial use without releasing the source

No third-party binaries, configuration files, or scripts are bundled; the added rules are declarative TOML file-path definitions only.

The full license text is in [LICENSE](LICENSE).

Original project: <https://github.com/harry0703/MangoDisk> · Author: [harry0703](https://github.com/harry0703)
