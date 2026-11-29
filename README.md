<h1 align="center">MangoDisk Slim</h1>

<p align="center">
  <b>MangoDisk</b>, stripped down to one thing: <b>scan → select → clean → quit</b>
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
> I removed most of the functionality and rebuilt the UI, but **the cleanup engine and rule library are upstream code, unchanged**.
>
> As required by GPL-3.0: the full source is provided here, the original author's attribution is preserved, and it is distributed under GPL-3.0 as well.
> **Thanks to harry0703 for the excellent original work.**

---

## Screenshots

![Idle screen](1.png)

A 420×420 window. One big orange button. That's it.

![Scan results](3.png)

Widens automatically after scanning: categories with sizes on the left, a checkable list on the right, expand a row for details.

![Cleanup complete](2.png)

Stays on the completion page with how much was freed and how many files were deleted; failures can be expanded for detail.

---

## What it does

The original MangoDisk is a full toolkit — 10+ feature pages and 11 languages. All I wanted was one thing: **see what's eating space, tick it, clean it.**

So this version:

- **Cleanup only** — space analysis, duplicate files, large files, privacy cleanup, startup items, app uninstall, system optimization, and AI explanations are all gone
- **Rebuilt UI** — from a resizable 1280×800 multi-page app down to a small 420×420 window
- **Simplified Chinese only** — the other 10 languages are removed
- **Cleanup engine untouched** — the Rust backend and the TOML rule library are unchanged line for line, so cleaning behaves exactly like the original

| | Original | Slim |
|---|---|---|
| Window | 1280×800, resizable | 420×420, grows to 880×560 after scanning |
| Feature pages | 10+ | 1 |
| Frontend files | 250+ | 27 |
| Frontend bundle | several MB | 156 KB |
| Languages | 11 | Simplified Chinese only |
| Cleanup engine | Rust | **identical, unchanged** |
| Cleanup rules | TOML rule library | **preserved as-is** |
| Tray / floating window / auto-update | yes | no |

---

## Usage

1. **Double-click `MangoDisk-SLIM.exe`** — a 420×420 window appears (repeated double-clicks won't open a second instance). The prebuilt binary is published on the [Releases](https://github.com/Zeray-World/MangoDisk-Slim/releases) page — it is not stored in this repository; to build it yourself, see [Building from source](#building-from-source)
2. Click the big orange **立即扫描** (Scan now) button, or press Enter
3. The window widens: categories on the left, a checkable list on the right
   - Only **safe items** are checked by default; rows tagged "需重建" (needs rebuild) or "需关闭应用" (close the app first) start unchecked
   - **Clicking a row's text expands its description and does not change the checkbox**; tick the box on the left to select
4. Click **清理选中项** (Clean selected) at the bottom right. It finishes on the completion page — click 关闭 (Close), or press Esc, or click ✕ to exit

### Keyboard

| Key | Action |
|---|---|
| `Enter` | Start scanning (idle screen only) |
| `Esc` | While scanning = cancel scan; while cleaning = stop cleaning; while idle = close the window |

### The three icons in the top right

| Icon | Action |
|---|---|
| Shield | Restart as administrator (raises UAC). Elevation is required to clean system-level junk; the icon turns orange once you're elevated |
| — | Minimize |
| ✕ | Close |

### Custom cleanup targets

At the bottom of the idle screen there's **自定义清理内容** (custom cleanup targets): add directories you want cleaned (game caches, project temp files, etc.) and every scan will include them alongside the built-in rules. Up to 15 paths, each with a configurable icon and an optional "requires administrator" flag.

---

## The numbers aren't moving — is it frozen?

Not necessarily. Two situations look like a hang:

1. **Emptying the Recycle Bin.** This calls Windows' own empty-bin API, which **reports no progress and cannot be interrupted mid-way**; a 6 GB bin typically takes 1–3 minutes. The UI says so explicitly. Pressing cancel won't take effect until it finishes — that's the OS API, not a frozen app.
2. **A rule containing tens of thousands of small files.** Progress refreshes every 500 ms, but with that many files the counter appears to crawl.

**How to tell "slow" from "actually frozen"**: check whether `MangoDisk-SLIM.exe` shows disk I/O in Task Manager. I/O means it's working; CPU at 0% and disk at 0 for more than five minutes means it's genuinely stuck.

**To avoid the slow step**: untick the Recycle Bin row on the results page before cleaning — everything else still gets cleaned.

---

## Known limitations

- **There is no "close locking programs before cleaning" flow.** Items that require closing an app (browser caches, WeChat logs, etc.) start unchecked; if you tick them anyway, locked files are skipped rather than causing an error
- **The Recycle Bin carries a "需重建" (needs rebuild) tag.** That wording is accurate for build caches but misleading for the bin — deleting it is permanent, nothing rebuilds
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
├── src.7z                  Source archive — extract before building
│   └── src/                (contents once extracted)
│       ├── script.ico      Icon master
│       ├── src/            Frontend (Vue 3 + TypeScript)
│       │   ├── App.vue     State machine: idle / scanning / results / cleaning / done
│       │   └── mini/       New UI components (9 files)
│       └── src-tauri/      Rust backend
├── 1.png  2.png  3.png     Screenshots
├── LICENSE                 GPL-3.0
└── README.md               This file
```


---

## License

**GPL-3.0**. This project is a derivative of [harry0703/MangoDisk](https://github.com/harry0703/MangoDisk) and is therefore bound by GPL-3.0:

- ✅ Personal use, modification, self-built binaries: unrestricted
- ✅ Redistribution (including modified binaries): allowed, but you **must ship the source**, keep the GPL-3.0 license, and preserve the original author's attribution
- ❌ No closed-source distribution, and no commercial use without releasing the source

The full license text is in [LICENSE](LICENSE).

Original project: <https://github.com/harry0703/MangoDisk> · Author: [harry0703](https://github.com/harry0703)
