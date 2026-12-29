import { EXTRA_RULE_TEXT } from './extra-rule-text';

// 由上游 zh-CN 语言包抽取的清理规则文案（仅保留精简版用到的部分）。
export const CLEANUP_CATEGORY_TEXT: Record<string, string> = {
  "ai": "AI 模型与缓存",
  "custom": "自定义清理",
  "system": "系统",
  "browser": "浏览器",
  "container": "容器",
  "dev": "开发工具",
  "app": "应用"
};

export interface CleanupRuleText { name: string; description: string; impact: string; }

export const CLEANUP_RULE_TEXT: Record<string, CleanupRuleText> = {
  "dev.gradle-diagnostic-logs": {
    "name": "Gradle 历史守护进程日志",
    "description": "Gradle 用户目录 daemon 子目录中超过 30 天的 .log 日志（Gradle 官方默认本身也每 14 天自动清理旧日志）",
    "impact": "仅删除 30 天前的守护进程日志，不影响依赖缓存、构建配置与项目文件；仅损失过期排障日志。"
  },
  "dev.npm-diagnostic-logs": {
    "name": "npm 历史日志",
    "description": "npm 默认缓存目录 _logs 中超过 30 天的 .log 调试日志（不含 -timing.json 计时文件）",
    "impact": "仅删除 30 天前的纯日志文件，不影响 npm 包缓存、登录配置与项目依赖；仅损失过期排障日志。"
  },
  "browser.cent-browser-cache": {
    "name": "百分浏览器缓存",
    "description": "百分浏览器（Cent Browser）默认及各 Profile 的网页、代码与 GPU 缓存",
    "impact": "只删除可自动重建的浏览缓存，不删除 Cookie、登录状态、历史、收藏夹或网站本地存储；浏览器未关闭时锁定文件自动跳过。"
  },
  "browser.qq-browser-cache": {
    "name": "QQ 浏览器缓存",
    "description": "QQ 浏览器默认及各 Profile 的网页、代码与 GPU 缓存（需关闭 QQBrowser）",
    "impact": "只删除可自动重建的浏览缓存，不删除 Cookie、登录状态、浏览历史、收藏夹、密码或网站本地存储。"
  },
  "dev.qoder-diagnostic-logs": {
    "name": "Qoder 历史运行日志",
    "description": "Qoder 与 Qoder CN 日志目录中超过 30 天的 .log 运行日志",
    "impact": "只清理 logs 子目录内 30 天前的 .log 日志，不触碰数据库、账号凭据、对话资产、设置与更新包。"
  },
  "dev.trae-diagnostic-logs": {
    "name": "Trae 历史运行日志",
    "description": "Trae 与 Trae CN 的 logs 目录中超过 30 天的 .log 与 .alaudalog 运行日志",
    "impact": "只清理 30 天前的历史运行日志，不影响对话记录、代码索引、设置与插件；可能损失过期排障信息。"
  },
  "dev.trae-cache": {
    "name": "Trae 编辑器渲染缓存",
    "description": "Trae 与 Trae CN 的网页渲染、代码与显卡着色器缓存（纯缓存子目录）",
    "impact": "不删除对话记录（含加密对话库 ModularData）、项目索引、设置、插件、账号数据或日志；首次启动部分界面重建缓存略慢，需关闭 Trae 后清理。"
  },
  "ai.claude-code-cache": {
    "name": "Claude Code 更新说明缓存",
    "description": "Claude Code 下载的更新说明缓存",
    "impact": "不会删除对话、提示词历史、插件、下载内容或设置；更新说明可重新下载。"
  },
  "ai.huggingface-xet-cache": {
    "name": "Hugging Face 下载缓存",
    "description": "用于加快 Hugging Face 下载和上传的临时文件",
    "impact": "不会删除模型、数据集或未完成的上传任务，之后传输时可能重新下载这些文件。"
  },
  "app.adobe-media-cache": {
    "name": "Adobe 媒体缓存",
    "description": "Adobe 创意应用生成的媒体分析和预览缓存",
    "impact": "不会删除项目素材或预设；下次打开项目可能需要重新分析媒体。"
  },
  "app.battlenet-cache": {
    "name": "Battle.net 缓存",
    "description": "Battle.net 使用的启动器下载内容、Blizzard 临时文件和界面渲染缓存",
    "impact": "需要关闭 Battle.net 和 Agent；账户、浏览器会话、启动器设置、已安装游戏、下载和补丁状态会保留，界面内容之后可能重新下载。"
  },
  "app.chatgpt-cache": {
    "name": "Codex 桌面端渲染缓存",
    "description": "Codex 桌面端（Microsoft Store 包内 WebView）的渲染、GPU 与扩展包缓存（不含日志；不覆盖独立 ChatGPT 客户端）",
    "impact": "不包含日志、对话、项目与登录凭据；需关闭 Codex 桌面端后清理，缓存会在下次启动时重建。"
  },
  "app.codex-diagnostic-logs": {
    "name": "Codex 桌面端历史诊断日志",
    "description": "Codex 桌面端 Logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响对话、项目、凭据和用户目录下的 .codex 数据，只损失过期排障信息。"
  },
  "app.discord-cache": {
    "name": "Discord 应用缓存",
    "description": "Discord 渲染、GPU 与 Service Worker 缓存（日志已拆分）",
    "impact": "不删除登录信息、消息数据库与设置；需关闭 Discord 后清理，缓存会在下次启动时重建。"
  },
  "app.discord-diagnostic-logs": {
    "name": "Discord 历史诊断日志",
    "description": "Discord logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响登录令牌、消息缓存与设置，只损失过期排障信息。"
  },
  "app.douyin-live-updater-cache": {
    "name": "抖音直播伴侣更新缓存",
    "description": "抖音直播伴侣下载后留下的旧安装包",
    "impact": "不会卸载应用或删除直播内容；需要更新时会重新下载安装包。"
  },
  "app.dropbox-rendering-cache": {
    "name": "Dropbox 界面缓存",
    "description": "Dropbox 桌面界面生成的临时网页、代码、GPU 与着色器数据",
    "impact": "需要关闭 Dropbox；账户、同步文件、浏览器存储、会话、设置和同步恢复缓存会保留，界面内容之后可重新生成。"
  },
  "app.ea-rendering-cache": {
    "name": "EA app 渲染缓存",
    "description": "EA app 界面使用的临时浏览器缓存和 QML 编译缓存",
    "impact": "需要关闭 EA app；账户、已安装游戏、下载、离线状态和浏览器存储会保留，界面缓存之后会重建。"
  },
  "app.electron-cache": {
    "name": "Electron 应用渲染缓存",
    "description": "Slack、Teams、Figma、Obsidian、Insomnia、Claude、GitHub Desktop 的渲染、GPU 与字典缓存",
    "impact": "已移除日志与崩溃报告目录；不删除账号、消息、工作区、设置与扩展，需关闭应用后清理。"
  },
  "app.electron-updater-cache": {
    "name": "Electron 应用更新缓存",
    "description": "GoWhisper、WeFlow、GitMind、Qoder、LM Studio 与 WorkBuddy 保留的已下载更新安装包",
    "impact": "不会删除应用或应用数据；移除的更新包可能需要重新下载，清理前需关闭对应应用。"
  },
  "app.epic-games-diagnostic-logs": {
    "name": "Epic Games 历史诊断日志",
    "description": "Epic Games Launcher 的 Logs 与 Crashes 中超过 30 天的日志和转储",
    "impact": "不影响已安装游戏、下载、清单与补丁状态，只损失过期排障信息。"
  },
  "app.flashvoice-cache": {
    "name": "FlashVoice 缓存",
    "description": "FlashVoice 生成的可重建 WebKit 或 WebView2 内容、代码、图形、组件与诊断缓存",
    "impact": "不会删除语音模型、录音、转写、设置或应用文件；关闭 FlashVoice 后清理。"
  },
  "app.game-launcher-cache": {
    "name": "Epic 与 Ubisoft 启动器缓存",
    "description": "Epic Games 与 Ubisoft 启动器的网页缓存（日志与崩溃报告已拆分）",
    "impact": "不影响游戏本体、下载、清单与补丁状态；需关闭启动器后清理。"
  },
  "app.gitmind-diagnostic-logs": {
    "name": "GitMind 历史诊断日志",
    "description": "GitMind logs 与崩溃报告目录中超过 30 天的日志和转储",
    "impact": "不影响思维导图、账号与设置，只损失过期排障信息。"
  },
  "app.gitmind-rendering-cache": {
    "name": "GitMind 渲染缓存",
    "description": "GitMind 的网页、GPU 与 Service Worker 缓存（日志与崩溃报告已拆分）",
    "impact": "不影响思维导图、账号与设置；需关闭 GitMind 后清理。"
  },
  "app.iqiyi-rendering-cache": {
    "name": "爱奇艺界面缓存",
    "description": "爱奇艺生成的临时界面缓存",
    "impact": "不会删除离线视频、下载记录、账号或设置；关闭爱奇艺后清理。"
  },
  "app.netease-cloud-music-cache": {
    "name": "网易云音乐渲染缓存",
    "description": "网易云音乐的网页、GPU 与 Service Worker 缓存（日志已拆分）",
    "impact": "不影响下载的音乐、歌单与账号；需关闭网易云音乐后清理。"
  },
  "app.netease-cloud-music-diagnostic-logs": {
    "name": "网易云音乐历史诊断日志",
    "description": "网易云音乐 Log 目录中超过 30 天的 .log 日志",
    "impact": "不影响下载的音乐、歌单与账号，只损失过期排障信息。"
  },
  "app.netease-music-playback-cache": {
    "name": "网易云音乐播放缓存",
    "description": "在线播放音乐时产生的临时音频缓存",
    "impact": "不删除已下载歌曲、歌单或账号；清理后播放可能需要重新加载。请先关闭网易云音乐。"
  },
  "app.notion-cache": {
    "name": "Notion 应用缓存",
    "description": "Notion 的网页、GPU 与 Service Worker 缓存（日志与崩溃报告已拆分）",
    "impact": "不影响工作区、离线页面和登录状态；需关闭 Notion 后清理。"
  },
  "app.notion-diagnostic-logs": {
    "name": "Notion 历史诊断日志",
    "description": "Notion logs 与崩溃报告目录中超过 30 天的日志和转储",
    "impact": "不影响工作区、离线页面、登录状态与设置，只损失过期排障信息。"
  },
  "app.notion-service-worker-cache": {
    "name": "Notion 网页响应缓存",
    "description": "Notion 渲染分区中的 Service Worker 响应缓存",
    "impact": "保留页面记录和账号数据；离线使用前，可能需要联网重新下载资源。请在关闭 Notion 后清理。"
  },
  "app.obs-diagnostic-cache": {
    "name": "OBS 分析数据与崩溃报告",
    "description": "OBS 的 profiler_data 与崩溃报告（日志已由 OBS 历史诊断日志项负责）",
    "impact": "不影响场景、配置、插件与录制文件；profiler 分析与崩溃报告超过 30 天后清理，删除后无法恢复。"
  },
  "app.obs-diagnostic-logs": {
    "name": "OBS 历史诊断日志",
    "description": "OBS Studio logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响场景、配置、插件与录制文件，只损失过期排障信息。"
  },
  "app.postman-cache": {
    "name": "Postman 应用缓存",
    "description": "Postman 的网页、GPU 与 Service Worker 缓存（日志已拆分）",
    "impact": "不影响集合、环境、历史记录与登录状态；需关闭 Postman 后清理。"
  },
  "app.postman-diagnostic-logs": {
    "name": "Postman 历史诊断日志",
    "description": "Postman logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响集合、环境、历史记录与登录状态，只损失过期排障信息。"
  },
  "app.powertoys-diagnostic-logs": {
    "name": "PowerToys 历史日志",
    "description": "PowerToys 各模块 Logs 目录中超过 30 天的 Log_YYYY-MM-DD.log 日志",
    "impact": "只匹配版本目录下的日期日志；不影响 PowerToys 配置、快捷键、布局和模块设置。"
  },
  "app.qq-diagnostic-logs": {
    "name": "QQ 历史诊断日志",
    "description": "QQ log 目录中超过 30 天的 .log / .xlog 日志",
    "impact": "不影响消息数据库、接收文件和登录状态，只损失过期排障信息。"
  },
  "app.qq-rendering-cache": {
    "name": "QQ 渲染缓存",
    "description": "QQ 的网页、GPU 与 Service Worker 缓存（日志已拆分）",
    "impact": "不影响账号、消息、文件和登录状态；需关闭 QQ 后清理。"
  },
  "app.qqlive-diagnostic-logs": {
    "name": "腾讯视频历史诊断日志",
    "description": "腾讯视频 Log 目录中超过 30 天的 .log 日志",
    "impact": "不影响离线视频、账号与设置，只损失过期排障信息。"
  },
  "app.qqlive-rendering-cache": {
    "name": "腾讯视频渲染缓存",
    "description": "腾讯视频的 WebView 与图片缓存（日志已拆分）",
    "impact": "不影响离线视频、账号与播放记录；需关闭腾讯视频后清理。"
  },
  "app.signal-cache": {
    "name": "Signal 应用缓存",
    "description": "Signal Desktop 的网页、GPU 与 Service Worker 缓存（日志已拆分）",
    "impact": "不影响消息数据库、附件、密钥与登录状态；需关闭 Signal 后清理。"
  },
  "app.signal-diagnostic-logs": {
    "name": "Signal 历史诊断日志",
    "description": "Signal logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响消息数据库、附件、密钥与登录状态，只损失过期排障信息。"
  },
  "app.sogou-input-cache": {
    "name": "搜狗输入法缓存",
    "description": "搜狗输入法界面生成的网页响应与代码缓存",
    "impact": "不会删除用户词库、个性化数据、备份、设置、模型、组件、更新或浏览器存储；退出搜狗输入法相关进程后清理。"
  },
  "app.spotify-rendering-cache": {
    "name": "Spotify 界面渲染缓存",
    "description": "Spotify 桌面界面生成的临时网页、代码、GPU 与着色器数据",
    "impact": "需要关闭 Spotify；账户、历史、设置、流媒体存储、离线下载和应用文件会保留，界面内容之后可能重新下载或编译。"
  },
  "app.steam-rendering-cache": {
    "name": "Steam 界面渲染缓存",
    "description": "Steam 的 Chromium 界面使用的临时网页、代码、GPU 与着色器数据",
    "impact": "需要完全退出 Steam；账户、Cookie、历史、设置、已安装游戏、下载和游戏着色器缓存会保留，界面内容之后可能重新下载或编译。"
  },
  "app.teams-msix-cache": {
    "name": "Teams 渲染缓存",
    "description": "新版 Teams 的网页和图形渲染缓存",
    "impact": "聊天、下载文件和登录数据会保留；关闭 Teams 后清理。"
  },
  "app.telegram-temporary-cache": {
    "name": "Telegram 临时文件",
    "description": "Telegram Desktop 生成的通知图片、托盘图标、日历导出临时文件和崩溃转储",
    "impact": "需要完全退出 Telegram；账户、聊天、已下载媒体、设置和表情资源会保留。"
  },
  "app.tencent-meeting-cache": {
    "name": "腾讯会议渲染缓存",
    "description": "腾讯会议的 WebView 与渲染缓存（日志已拆分）",
    "impact": "不影响账号、录制文件与设置；需关闭腾讯会议后清理。"
  },
  "app.tencent-meeting-diagnostic-logs": {
    "name": "腾讯会议历史诊断日志",
    "description": "腾讯会议 Logs 目录中超过 30 天的 .log / .xlog 日志",
    "impact": "不影响录制文件、账号、设置与会议数据，只损失过期排障信息。"
  },
  "app.vesktop-cache": {
    "name": "Vesktop 缓存",
    "description": "Vesktop 的网页响应缓存和代码缓存。",
    "impact": "退出 Vesktop 后清理，保留登录状态、设置和主题。"
  },
  "app.vlc-cache": {
    "name": "VLC 封面与崩溃缓存",
    "description": "VLC media player 生成的封面图片缓存和崩溃转储",
    "impact": "需要关闭 VLC；偏好设置、播放列表、媒体库和媒体文件会保留，封面之后可能重新提取或下载。"
  },
  "app.wechat-diagnostic-cache": {
    "name": "微信渲染与崩溃缓存",
    "description": "微信渲染缓存与崩溃报告（日志已拆分到微信历史诊断日志）",
    "impact": "不影响账号、聊天记录、接收文件与登录状态；需关闭微信后清理。"
  },
  "app.wechat-diagnostic-logs": {
    "name": "微信历史诊断日志",
    "description": "微信 / Weixin 日志目录中超过 30 天的 .log / .xlog 日志",
    "impact": "日志位于账号与聊天数据库之外；不影响聊天记录、接收文件、图片和登录状态，只损失过期排障信息。"
  },
  "app.wechat-rendering-cache": {
    "name": "微信渲染缓存",
    "description": "微信多个渲染分区生成的可重建网页、代码、GPU 与着色器缓存",
    "impact": "不会删除账号、消息、文件、历史记录、Cookie 或登录状态；关闭微信后清理。"
  },
  "app.wecom-diagnostic-logs": {
    "name": "企业微信历史诊断日志",
    "description": "企业微信 Log 目录中超过 30 天的 .log / .xlog 日志",
    "impact": "不影响账号、消息、文档、下载与设置，只损失过期排障信息。"
  },
  "app.whatsapp-rendering-cache": {
    "name": "WhatsApp 渲染缓存",
    "description": "WhatsApp 生成的可重建 WebView2 内容、代码、GPU、着色器、组件、字典与响应缓存",
    "impact": "不会删除账号、消息、凭据、设置、历史记录、网络状态或浏览器存储；关闭 WhatsApp 后清理。"
  },
  "app.winget-diagnostic-logs": {
    "name": "WinGet 历史日志",
    "description": "WinGet 诊断目录 DiagOutputDir 中超过 30 天的 WinGet-*.log 日志",
    "impact": "只匹配第一层的旧日志；不会清理安装数据库、软件源、设置或安装包。"
  },
  "app.wps-cache": {
    "name": "WPS Office 应用缓存",
    "description": "WPS Office 生成的可重建应用、系统网络与临时文件缓存",
    "impact": "不会删除文档、恢复数据、模板、云文件、账号、偏好设置或浏览器存储；关闭 WPS Office 后清理。"
  },
  "app.wps-diagnostic-logs": {
    "name": "WPS 历史诊断日志",
    "description": "WPS office6 下 log / dump 目录中超过 30 天的历史诊断日志",
    "impact": "不影响文档、恢复数据、备份、模板、插件、账号与设置，只损失过期排障信息。"
  },
  "app.wps-rendering-cache": {
    "name": "WPS Office 渲染缓存",
    "description": "WPS Office 网页界面生成的可重建网络响应与代码缓存",
    "impact": "不会删除文档、恢复数据、云文件、账号、Cookie、数据库或浏览器持久化状态；关闭 WPS Office 后清理。"
  },
  "app.youku-diagnostic-logs": {
    "name": "优酷历史诊断日志",
    "description": "优酷 logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响账号、播放记录与设置，只损失过期排障信息。"
  },
  "app.youku-rendering-cache": {
    "name": "优酷渲染缓存",
    "description": "优酷客户端的网页、GPU 与图片缓存（日志已拆分）",
    "impact": "不影响账号、播放记录与设置；需关闭优酷后清理。"
  },
  "app.zenaion-cache": {
    "name": "ZenAion 应用缓存",
    "description": "ZenAion 生成的可重建元数据、日志、网页、代码、GPU、着色器与组件缓存",
    "impact": "不会删除身份、账号、记忆、技能、Agent 状态、设置或浏览器存储；关闭 ZenAion 及其 Agent 主机后清理。"
  },
  "app.zoom-diagnostic-logs": {
    "name": "Zoom 历史诊断日志",
    "description": "Zoom logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响录制文件、账号与会议历史，只损失过期排障信息。"
  },
  "browser.2345-cache": {
    "name": "2345 浏览器缓存",
    "description": "2345 浏览器保存的临时网页、代码、GPU、Dawn 和着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 2345 浏览器后清理，缓存之后会按需重建。"
  },
  "browser.360-safe-cache": {
    "name": "360 安全浏览器缓存",
    "description": "360 安全浏览器保存的临时网页、代码、GPU、Dawn 和着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 360 安全浏览器后清理，缓存之后会按需重建。"
  },
  "browser.360-speed-cache": {
    "name": "360 极速浏览器缓存",
    "description": "360 极速浏览器保存的临时网页、代码、GPU、着色器和组件下载缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 360 极速浏览器后清理，缓存之后会按需重建或重新下载。"
  },
  "browser.arc-cache": {
    "name": "Arc 缓存",
    "description": "Arc 保存的临时网页和启动文件",
    "impact": "不会清理空间、Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.brave-cache": {
    "name": "Brave 缓存",
    "description": "Brave 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.brave-origin-cache": {
    "name": "Brave Origin 缓存",
    "description": "独立版 Brave Origin 保存的网页和启动临时文件。",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.chrome-cache": {
    "name": "Chrome 缓存",
    "description": "Chrome 生成的临时网页、代码、GPU 与着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.chrome-offline-cache": {
    "name": "Chrome 离线缓存",
    "description": "Chrome 为加速访问或离线使用保存的网站数据",
    "impact": "不会删除密码、历史或书签；部分网站之后需要重新下载离线内容。"
  },
  "browser.chromium-cache": {
    "name": "Chromium 缓存",
    "description": "Chromium 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.duckduckgo-cache": {
    "name": "DuckDuckGo 渲染缓存",
    "description": "DuckDuckGo 浏览器的网页和图形渲染缓存",
    "impact": "书签、历史记录、密码和登录数据会保留；关闭浏览器后清理。"
  },
  "browser.edge-cache": {
    "name": "Edge 缓存",
    "description": "Edge 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.edge-offline-cache": {
    "name": "Edge 离线缓存",
    "description": "Edge 为加速访问或离线使用保存的网站数据",
    "impact": "不会删除密码、历史或书签；部分网站之后需要重新下载离线内容。"
  },
  "browser.firefox-cache": {
    "name": "Firefox 缓存",
    "description": "Firefox 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史或扩展数据；下次使用时会按需重建。"
  },
  "browser.gecko-family-cache": {
    "name": "Gecko 应用缓存",
    "description": "Floorp、LibreWolf、Waterfox 和 Thunderbird 的网络与启动缓存",
    "impact": "书签、邮件和配置文件会保留；关闭相关应用后清理。"
  },
  "browser.helium-cache": {
    "name": "Helium 缓存",
    "description": "Helium 生成的网页、脚本和图形缓存",
    "impact": "需要时会重新生成；保留浏览记录、登录资料和设置。"
  },
  "browser.opera-cache": {
    "name": "Opera 缓存",
    "description": "Opera 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史或扩展数据；下次使用时会按需重建。"
  },
  "browser.sogou-cache": {
    "name": "搜狗高速浏览器缓存",
    "description": "搜狗高速浏览器保存的临时网页、代码、GPU、Dawn 和着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭搜狗高速浏览器后清理，缓存之后会按需重建。"
  },
  "browser.uc-cache": {
    "name": "UC 浏览器缓存",
    "description": "UC 浏览器保存的临时网页、代码、GPU、着色器和组件下载缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 UC 浏览器后清理，缓存之后会按需重建或重新下载。"
  },
  "browser.vivaldi-cache": {
    "name": "Vivaldi 缓存",
    "description": "Vivaldi 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.zen-cache": {
    "name": "Zen 缓存",
    "description": "Zen 生成的网页和启动缓存",
    "impact": "需要时会重新生成；保留浏览记录、登录资料和设置。"
  },
  "cc.4sync": {
    "name": "4Sync · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.abbyy-finereader-11-0-2": {
    "name": "ABBYY FineReader 11.0 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.abbyy-finereader-11-0-3": {
    "name": "ABBYY FineReader 11.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.acrobat-distiller-10-1": {
    "name": "Acrobat Distiller 10 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.acrobat-distiller-10-2": {
    "name": "Acrobat Distiller 10 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.acronis-true-image": {
    "name": "Acronis True Image · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.ad-aware": {
    "name": "Ad-Aware · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.ad-aware-se-personal": {
    "name": "Ad-Aware SE Personal · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.adobe-acrobat-10-0": {
    "name": "Adobe Acrobat 10.0 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-acrobat-9-0": {
    "name": "Adobe Acrobat 9.0 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-acrobat-reader-7-0": {
    "name": "Adobe Acrobat Reader 7.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-acrobat-xi": {
    "name": "Adobe Acrobat XI · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-air": {
    "name": "Adobe Air · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.adobe-fireworks-6-0": {
    "name": "Adobe Fireworks 6.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.adobe-photoshop-cs2": {
    "name": "Adobe Photoshop CS2 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-photoshop-elements-12-1": {
    "name": "Adobe Photoshop Elements 12 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.adobe-photoshop-elements-12-2": {
    "name": "Adobe Photoshop Elements 12 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-premiere-elements-12-1": {
    "name": "Adobe Premiere Elements 12 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-premiere-elements-12-2": {
    "name": "Adobe Premiere Elements 12 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.adobe-premiere-elements-12-3": {
    "name": "Adobe Premiere Elements 12 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.adobe-premiere-pro-cc-3": {
    "name": "Adobe Premiere Pro CC · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.adobe-premiere-pro-cc-4": {
    "name": "Adobe Premiere Pro CC · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.adobe-premiere-pro-cc-5": {
    "name": "Adobe Premiere Pro CC · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-reader-10-0": {
    "name": "Adobe Reader 10.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-reader-11-0": {
    "name": "Adobe Reader 11.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-reader-8-0": {
    "name": "Adobe Reader 8.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-reader-9-0": {
    "name": "Adobe Reader 9.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.adobe-reader-dc": {
    "name": "Adobe Reader DC · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.aimersoft-video-converter-ultimate-1": {
    "name": "Aimersoft Video Converter Ultimate · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.aimersoft-video-converter-ultimate-2": {
    "name": "Aimersoft Video Converter Ultimate · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.amazon-kindle-for-pc-1": {
    "name": "Amazon Kindle for PC · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.amazon-kindle-for-pc-2": {
    "name": "Amazon Kindle for PC · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.amazon-music": {
    "name": "Amazon Music · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.anonymizer": {
    "name": "Anonymizer · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.antivir-desktop": {
    "name": "AntiVir Desktop · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.any-video-converter-ultimate": {
    "name": "Any Video Converter Ultimate · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.ashampoo-burning-studio-10-1": {
    "name": "Ashampoo Burning Studio 10 · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.ashampoo-burning-studio-10-2": {
    "name": "Ashampoo Burning Studio 10 · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.ashampoo-burning-studio-11": {
    "name": "Ashampoo Burning Studio 11 · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.ashampoo-burning-studio-14": {
    "name": "Ashampoo Burning Studio 14 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avast-antivirus-1": {
    "name": "Avast! Antivirus · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avast-antivirus-2": {
    "name": "Avast! Antivirus · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.avg-antivirus-10-0-1": {
    "name": "AVG AntiVirus 10.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-10-0-2": {
    "name": "AVG AntiVirus 10.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-10-0-3": {
    "name": "AVG AntiVirus 10.0 · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.avg-antivirus-2012-1": {
    "name": "AVG AntiVirus 2012 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-2012-2": {
    "name": "AVG AntiVirus 2012 · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.avg-antivirus-2013-1": {
    "name": "AVG AntiVirus 2013 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-2013-2": {
    "name": "AVG AntiVirus 2013 · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.avg-antivirus-8-0-1": {
    "name": "AVG AntiVirus 8.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-8-0-2": {
    "name": "AVG AntiVirus 8.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-9-0-1": {
    "name": "AVG AntiVirus 9.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.avg-antivirus-9-0-2": {
    "name": "AVG AntiVirus 9.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.bearshare": {
    "name": "BearShare · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.bluestacks-1": {
    "name": "BlueStacks · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.bluestacks-2": {
    "name": "BlueStacks · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.bluestacks-3": {
    "name": "BlueStacks · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.cdburnerxp": {
    "name": "CDBurnerXP · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.connectify-hotspot-2": {
    "name": "Connectify Hotspot · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.convertxtodvd-1": {
    "name": "ConvertXToDVD · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.convertxtodvd-2": {
    "name": "ConvertXToDVD · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.convertxtodvd-3": {
    "name": "ConvertXToDVD · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.corel-videostudio-pro-x4": {
    "name": "Corel VideoStudio Pro X4 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.corel-videostudio-pro-x5": {
    "name": "Corel VideoStudio Pro X5 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.cuteftp-9-1": {
    "name": "CuteFTP 9 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cuteftp-9-2": {
    "name": "CuteFTP 9 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.cuteftp-home-7-0": {
    "name": "CuteFTP Home 7.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cuteftp-home-8-0-1": {
    "name": "CuteFTP Home 8.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cuteftp-home-8-0-2": {
    "name": "CuteFTP Home 8.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.cuteftp-pro-7-0": {
    "name": "CuteFTP Pro 7.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cuteftp-pro-8-0": {
    "name": "CuteFTP Pro 8.0 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cyberlink-audiodirector-4": {
    "name": "CyberLink AudioDirector 4 · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.cyberlink-photodirector-3": {
    "name": "CyberLink PhotoDirector 3 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cyberlink-powerdirector-10-1": {
    "name": "CyberLink PowerDirector 10 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cyberlink-powerdirector-10-2": {
    "name": "CyberLink PowerDirector 10 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cyberlink-powerdirector-12-1": {
    "name": "CyberLink PowerDirector 12 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cyberlink-powerdirector-12-2": {
    "name": "CyberLink PowerDirector 12 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.cyberlink-powerdirector-12-3": {
    "name": "CyberLink PowerDirector 12 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.daemon-tools-1": {
    "name": "Daemon Tools · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.dc": {
    "name": "DC++ · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.directory-opus-10-1": {
    "name": "Directory Opus 10 · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.directory-opus-10-2": {
    "name": "Directory Opus 10 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.download-accelerator-plus": {
    "name": "Download Accelerator Plus · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.evernote": {
    "name": "Evernote · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.express-scribe": {
    "name": "Express Scribe · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.foxit-reader-6-0-1": {
    "name": "Foxit Reader 6.0 · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.foxit-reader-6-0-2": {
    "name": "Foxit Reader 6.0 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.foxit-reader-6-0-3": {
    "name": "Foxit Reader 6.0 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.foxit-reader-6-0-4": {
    "name": "Foxit Reader 6.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.foxit-reader-8-0": {
    "name": "Foxit Reader 8.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.frostwire": {
    "name": "FrostWire · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.gadu-gadu": {
    "name": "Gadu-Gadu · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.gom-player": {
    "name": "Gom Player · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.google-earth": {
    "name": "Google Earth · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.grisoft-avg-7-0": {
    "name": "Grisoft AVG 7.0 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.handbrake": {
    "name": "HandBrake · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.i2p": {
    "name": "I2P · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.imgburn": {
    "name": "ImgBurn · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.inkscape": {
    "name": "InkScape · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.internet-download-accelerator-1": {
    "name": "Internet Download Accelerator · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.internet-download-accelerator-2": {
    "name": "Internet Download Accelerator · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.java-1": {
    "name": "Java · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.java-2": {
    "name": "Java · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.kingsoft-office-2013-1": {
    "name": "Kingsoft Office 2013 · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.kingsoft-office-2013-2": {
    "name": "Kingsoft Office 2013 · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.kingsoft-office-2013-3": {
    "name": "Kingsoft Office 2013 · 转储与诊断文件（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.kingsoft-office-2013-4": {
    "name": "Kingsoft Office 2013 · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.logmein-1": {
    "name": "LogMeIn · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.logmein-2": {
    "name": "LogMeIn · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.mailwasher-pro-1": {
    "name": "MailWasher Pro · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.mailwasher-pro-2": {
    "name": "MailWasher Pro · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.malwarebytes-anti-malware-1": {
    "name": "Malwarebytes Anti-Malware · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.malwarebytes-anti-malware-2": {
    "name": "Malwarebytes Anti-Malware · 缓存与日志（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.manycam-4-0-109": {
    "name": "ManyCam 4.0.109 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.mcafee-antivirus": {
    "name": "McAfee AntiVirus · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.ms-onedrive": {
    "name": "MS OneDrive · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.ms-search": {
    "name": "MS Search · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-12-platinum-hd-suite-1": {
    "name": "Nero 12 Platinum HD Suite · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-12-platinum-hd-suite-2": {
    "name": "Nero 12 Platinum HD Suite · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.nero-12-platinum-hd-suite-3": {
    "name": "Nero 12 Platinum HD Suite · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-12-platinum-hd-suite-4": {
    "name": "Nero 12 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-12-platinum-hd-suite-5": {
    "name": "Nero 12 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-1": {
    "name": "Nero 14 Platinum HD Suite · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.nero-14-platinum-hd-suite-2": {
    "name": "Nero 14 Platinum HD Suite · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-3": {
    "name": "Nero 14 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-4": {
    "name": "Nero 14 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-5": {
    "name": "Nero 14 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-6": {
    "name": "Nero 14 Platinum HD Suite · 临时备份文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-7": {
    "name": "Nero 14 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-14-platinum-hd-suite-8": {
    "name": "Nero 14 Platinum HD Suite · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-burning-rom-10": {
    "name": "Nero Burning ROM 10 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-burning-rom-9": {
    "name": "Nero Burning ROM 9 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-video-11-1": {
    "name": "Nero Video 11 · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-video-11-2": {
    "name": "Nero Video 11 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-vision-10-1": {
    "name": "Nero Vision 10 · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nero-vision-10-2": {
    "name": "Nero Vision 10 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.nitro-pro-9-1": {
    "name": "Nitro Pro 9 · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.nitro-pro-9-2": {
    "name": "Nitro Pro 9 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.norton-antivirus": {
    "name": "Norton AntiVirus · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.openoffice-4-1": {
    "name": "OpenOffice 4 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.openoffice-4-2": {
    "name": "OpenOffice 4 · 日志与诊断文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.pando": {
    "name": "Pando · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.pdfcreator-2": {
    "name": "PDFCreator · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.pdfcreator-3": {
    "name": "PDFCreator · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.pdfcreator-4": {
    "name": "PDFCreator · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.pdfcreator-5": {
    "name": "PDFCreator · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-10": {
    "name": "PerfectDisk 10 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-11": {
    "name": "PerfectDisk 11 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-12": {
    "name": "PerfectDisk 12 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-12-5": {
    "name": "PerfectDisk 12.5 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-7-0": {
    "name": "PerfectDisk 7.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-8": {
    "name": "PerfectDisk 8 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.perfectdisk-9": {
    "name": "PerfectDisk 9 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.photodex-proshow-producer-1": {
    "name": "Photodex ProShow Producer · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-1": {
    "name": "Real Player · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-cloud-1": {
    "name": "Real Player Cloud · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-cloud-3": {
    "name": "Real Player Cloud · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.real-player-cloud-4": {
    "name": "Real Player Cloud · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-cloud-5": {
    "name": "Real Player Cloud · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.real-player-cloud-6": {
    "name": "Real Player Cloud · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.remote-desktop": {
    "name": "Remote Desktop · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.samsung-kies-1": {
    "name": "Samsung Kies · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.samsung-kies-2": {
    "name": "Samsung Kies · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.samsung-kies-3": {
    "name": "Samsung Kies · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.shareaza": {
    "name": "Shareaza · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.sketchup-make-2013": {
    "name": "SketchUp Make 2013 · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.smartftp": {
    "name": "SmartFTP · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.sony-vegas-pro-12-0-1": {
    "name": "Sony Vegas Pro 12.0 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.sony-vegas-pro-12-0-2": {
    "name": "Sony Vegas Pro 12.0 · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.sony-vegas-pro-12-0-3": {
    "name": "Sony Vegas Pro 12.0 · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.spyware-terminator": {
    "name": "Spyware Terminator · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.sublime-text": {
    "name": "Sublime Text · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.superantispyware-1": {
    "name": "SUPERAntiSpyware · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.superantispyware-2": {
    "name": "SUPERAntiSpyware · 转储与诊断文件（非纯日志项）",
    "description": "匹配崩溃转储、包索引、XML 或非纯文本日志文件，仅清理 30 天前的匹配文件；已移出默认勾选，执行前需确认。",
    "impact": "永久删除，清理后可能损失历史崩溃转储或诊断信息，无法恢复；执行前必须经过风险确认。"
  },
  "cc.symantec-antivirus": {
    "name": "Symantec AntiVirus · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.syncbackfree-1": {
    "name": "SyncBackFree · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.syncbackfree-2": {
    "name": "SyncBackFree · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.teamspeak": {
    "name": "TeamSpeak · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.the-bat": {
    "name": "The Bat · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.tivo-desktop": {
    "name": "Tivo Desktop · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.utorrent-2": {
    "name": "uTorrent · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.utorrent-3": {
    "name": "uTorrent · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.ventrilo-client-1": {
    "name": "Ventrilo Client · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.ventrilo-client-2": {
    "name": "Ventrilo Client · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.vncviewer-5": {
    "name": "VNCViewer 5 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.vso-blu-ray-converter-ultimate": {
    "name": "VSO Blu-ray Converter Ultimate · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.vso-dvd-converter-ultimate": {
    "name": "VSO DVD Converter Ultimate · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.vuze-1": {
    "name": "Vuze · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.vuze-2": {
    "name": "Vuze · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.webroot-spysweeper": {
    "name": "Webroot SpySweeper · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.winamp": {
    "name": "Winamp · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.windows-defender-1": {
    "name": "Windows Defender · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-error-reporting": {
    "name": "Windows 错误报告（机器级归档）",
    "description": "ProgramData 下 WER 的 ReportArchive、ReportQueue 与 Temp 中超过 30 天的文件（含 30 天前的历史队列报告）",
    "impact": "删除后不可恢复，会丢失 30 天前已归档及部分历史错误报告，无法再用于排障；最近 30 天内的待提交报告保留，执行前需确认。"
  },
  "cc.windows-log-files-2": {
    "name": "Windows Log Files · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-3": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-media-player-1": {
    "name": "Windows Media Player · 缓存与日志",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.windows-media-player-2": {
    "name": "Windows Media Player · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.winzip": {
    "name": "WinZip · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.zonealarm-logs-2": {
    "name": "ZoneAlarm (Logs) · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "container.docker-desktop-rendering-cache": {
    "name": "Docker Desktop 界面缓存",
    "description": "Docker Desktop 控制面板生成的临时网页、代码、GPU 与着色器数据",
    "impact": "需要关闭 Docker Desktop；镜像、容器、卷、构建缓存、设置、项目、诊断、日志和虚拟机磁盘会保留，控制面板内容之后可重新生成。"
  },
  "dev.android-cache": {
    "name": "Android SDK 临时缓存",
    "description": "Android SDK 管理器下载和解压时生成的临时缓存",
    "impact": "不会删除已安装 SDK、模拟器或项目；后续安装组件时可能重新下载。"
  },
  "dev.android-user-cache": {
    "name": "Android 用户缓存",
    "description": "Android 工具生成的下载和构建缓存",
    "impact": "不会删除 SDK、模拟器或项目；后续操作可能重新下载或生成资源。"
  },
  "dev.browser-automation-cache": {
    "name": "浏览器自动化运行时缓存",
    "description": "Playwright、Cypress 与 Selenium 下载的浏览器运行时",
    "impact": "清理后相关测试工具需要重新下载浏览器，离线环境下可能暂时不可用。"
  },
  "dev.build-accelerator-cache": {
    "name": "构建加速与基础设施缓存",
    "description": "sccache 与 Terraform 插件下载缓存",
    "impact": "不会删除项目或 Terraform 状态；后续构建和初始化可能重新下载或生成。"
  },
  "dev.cargo-cache": {
    "name": "Cargo 依赖缓存",
    "description": "Cargo 注册表下载缓存、解压源码与 rustup 未完成下载",
    "impact": "不再清理 .cargo/git，避免删除私有或本地 Git 依赖；清理后离线构建和下次构建需要重新下载 crate。"
  },
  "dev.ccache-cache": {
    "name": "ccache 编译缓存",
    "description": "ccache 保存的可重建编译结果",
    "impact": "源代码和 ccache 设置会保留；后续构建可能重新编译。"
  },
  "dev.copilot-cli-cache": {
    "name": "GitHub Copilot CLI 本地数据目录",
    "description": "LocalAppData/copilot 目录（原规则为整目录删除，未逐文件区分）",
    "impact": "深度清理：整目录删除，可能包含会话、缓存或其他未知用途数据，删除后无法恢复；不会自动勾选，执行前需要确认。"
  },
  "dev.cursor-diagnostic-logs": {
    "name": "Cursor 历史诊断日志",
    "description": "Cursor logs 目录中超过 30 天的 .log 文件",
    "impact": "只清理 30 天前的文本日志；设置、扩展、工作区、历史记录与恢复数据不受影响。"
  },
  "dev.dart-analysis-cache": {
    "name": "Dart 分析缓存",
    "description": "Dart 与 Flutter 工具生成的代码分析缓存",
    "impact": "不会删除项目或 SDK；编辑器和分析工具可能需要重新建立索引。"
  },
  "dev.editor-cache": {
    "name": "编辑器渲染缓存",
    "description": "VS Code、Cursor、Windsurf、VSCodium 的渲染、GPU 与代码缓存",
    "impact": "日志与崩溃报告已移出本项，由独立的历史诊断日志清理项负责；缓存重建后首次打开编辑器可能略慢，不影响设置、扩展、工作区和历史记录。"
  },
  "dev.electron-builder-cache": {
    "name": "electron-builder 缓存",
    "description": "electron-builder 下载的构建工具",
    "impact": "后续构建可能需要重新下载工具，离线构建可能失败。"
  },
  "dev.go-cache": {
    "name": "Go 构建缓存",
    "description": "Go 编译器生成的本机构建产物缓存",
    "impact": "不会删除源代码或模块；后续构建可能重新编译。"
  },
  "dev.go-module-cache": {
    "name": "Go 模块下载缓存",
    "description": "Go 模块代理下载的压缩包与校验数据",
    "impact": "不会删除源代码；后续构建可能重新下载模块。"
  },
  "dev.gradle-cache": {
    "name": "Gradle 构建缓存（不含守护进程日志）",
    "description": "Gradle 依赖构建缓存及 workers/notifications 状态（daemon 日志已拆分为独立的“Gradle 历史日志”无感项）",
    "impact": "清理后部分依赖需要重新下载或构建以恢复；项目源码、构建脚本、gradle.properties 与 Gradle wrapper 发行版不受影响。"
  },
  "dev.hex-cache": {
    "name": "Hex 软件包缓存",
    "description": "Hex 下载的软件包缓存",
    "impact": "凭据和配置会保留；关闭 Mix 任务后清理。"
  },
  "dev.jetbrains-cache": {
    "name": "JetBrains IDE 缓存",
    "description": "JetBrains IDE 与 Android Studio 的临时搜索、显示和日志数据",
    "impact": "不会删除项目或设置；关闭相关 IDE 后清理，下次启动会重新索引。"
  },
  "dev.jvm-tooling-cache": {
    "name": "JVM 工具链缓存",
    "description": "SBT 与 Ivy 下载的 JVM、启动组件和依赖缓存",
    "impact": "不会删除项目源代码；后续构建可能重新下载依赖或启动组件。"
  },
  "dev.maven-cache": {
    "name": "Maven 失败下载标记",
    "description": "Maven 本地仓库中超过 30 天的 .lastUpdated、.part 等失败下载残留",
    "impact": "不会删除 .m2/repository 中已安装的依赖和私有构件，只清理失败下载标记与临时文件。"
  },
  "dev.node-tooling-cache": {
    "name": "Node.js 工具链缓存",
    "description": "Corepack、nvm、Bun、node-gyp 与 Electron 下载的工具链缓存",
    "impact": "不会删除项目依赖；后续构建可能重新下载运行时或原生编译资源。"
  },
  "dev.npm-cache": {
    "name": "npm 包缓存（不含日志）",
    "description": "npm 缓存目录中的包体与 npx 缓存（_logs 调试日志已拆分为独立的“npm 历史日志”无感项）",
    "impact": "清理后未保留的包需重新下载；npm 配置、令牌凭据与全局已装包不受影响；与 npm 历史日志不重叠。"
  },
  "dev.nuget-cache": {
    "name": "NuGet HTTP 与插件缓存",
    "description": "NuGet 的 v3 缓存、插件缓存和临时目录",
    "impact": "不再清理 ~/.nuget/packages 全局包目录，避免影响私有源包和离线还原；HTTP 缓存会重新下载。"
  },
  "dev.package-manager-cache": {
    "name": "Composer 与 vcpkg 包缓存",
    "description": "Composer 下载缓存与 vcpkg 二进制缓存（不再包含 Deno 数据目录）",
    "impact": "已移除 Deno 根目录，保护 Deno 本地存储、数据库和历史记录；清理后下次安装依赖需要重新联网下载。"
  },
  "dev.pip-cache": {
    "name": "pip 下载缓存",
    "description": "Python pip 已下载的安装包与轮子缓存",
    "impact": "不会删除虚拟环境，后续安装时可能重新下载。"
  },
  "dev.pnpm-cache": {
    "name": "pnpm 内容寻址仓库",
    "description": "pnpm 全局包存储目录（LocalAppData/pnpm/store）",
    "impact": "已安装项目的硬链接仍可使用，但离线安装和后续安装需要重新下载包。"
  },
  "dev.puppeteer-cache": {
    "name": "Puppeteer 浏览器下载缓存",
    "description": "Puppeteer 下载的 Chrome 和 Firefox 运行时",
    "impact": "清理后需重新下载兼容的浏览器才能运行自动化，离线时无法恢复。"
  },
  "dev.python-tooling-cache": {
    "name": "Python 工具链缓存",
    "description": "Poetry 与 pyenv-win 保存的包和安装缓存",
    "impact": "不会删除虚拟环境或已安装解释器；后续操作可能重新下载依赖。"
  },
  "dev.sccache-cache": {
    "name": "sccache 编译缓存",
    "description": "sccache 为 Rust、C/C++ 等编译任务保存的可重建编译产物",
    "impact": "不会删除源代码或工具配置；后续构建可能重新编译。"
  },
  "dev.user-tool-cache": {
    "name": "开发工具下载缓存",
    "description": "bun、corepack、node-gyp、pyenv-win、ruff、mypy、pre-commit、selenium 的下载与工具缓存",
    "impact": "不影响项目源码、凭据、编辑器设置和已安装 SDK；清理后离线使用或下次运行时可能需要重新下载。"
  },
  "dev.uv-cache": {
    "name": "uv 缓存",
    "description": "uv 保存的依赖下载与构建缓存",
    "impact": "不会删除项目、虚拟环境或托管的 Python；后续操作可能重新下载或构建依赖。"
  },
  "dev.visual-studio-cache": {
    "name": "Visual Studio 缓存",
    "description": "Visual Studio 的临时搜索、显示和日志数据",
    "impact": "不会删除解决方案或扩展；关闭 Visual Studio 后清理，下次启动会重建索引。"
  },
  "dev.vscode-diagnostic-logs": {
    "name": "VS Code 历史诊断日志",
    "description": "VS Code logs 目录中超过 30 天的 .log 文件",
    "impact": "只清理 30 天前的文本日志；设置、扩展、工作区、历史记录与恢复数据不受影响。"
  },
  "dev.vscode-insiders-diagnostic-logs": {
    "name": "VS Code Insiders 历史诊断日志",
    "description": "VS Code Insiders logs 目录中超过 30 天的 .log 文件",
    "impact": "只清理 30 天前的文本日志；设置、扩展、工作区、历史记录与恢复数据不受影响。"
  },
  "dev.vscodium-diagnostic-logs": {
    "name": "VSCodium 历史诊断日志",
    "description": "VSCodium logs 目录中超过 30 天的 .log 文件",
    "impact": "只清理 30 天前的文本日志；设置、扩展、工作区、历史记录与恢复数据不受影响。"
  },
  "dev.windsurf-diagnostic-logs": {
    "name": "Windsurf 历史诊断日志",
    "description": "Windsurf logs 目录中超过 30 天的 .log 文件",
    "impact": "只清理 30 天前的文本日志；设置、扩展、工作区、历史记录与恢复数据不受影响。"
  },
  "dev.yarn-cache": {
    "name": "Yarn 下载缓存",
    "description": "Yarn 已下载的软件包缓存",
    "impact": "不会删除项目依赖，后续安装时可能重新下载。"
  },
  "project.autoconf-cache": {
    "name": "Autoconf 缓存",
    "description": "项目中的 autom4te.cache 生成文件",
    "impact": "源代码会保留；下次配置项目时会重新生成。"
  },
  "project.clojure-cli-cache": {
    "name": "Clojure CLI 缓存",
    "description": "项目中的 .cpcache 生成文件",
    "impact": "源代码会保留；下次运行时会重新生成。"
  },
  "project.cmake-build-artifacts": {
    "name": "CMake 构建产物",
    "description": "CMake 项目常见的独立构建目录",
    "impact": "CMakeLists.txt 和源码会保留；需要重新配置并构建。"
  },
  "project.composer-build-artifacts": {
    "name": "Composer 项目依赖",
    "description": "PHP Composer 项目安装的 vendor 依赖目录",
    "impact": "源码、composer.json 与锁文件会保留；依赖需要重新安装。"
  },
  "project.dotnet-build-artifacts": {
    "name": ".NET 构建产物",
    "description": ".NET 项目的 bin 与 obj 编译目录",
    "impact": "项目文件和源代码会保留；下次构建需要重新编译。"
  },
  "project.dune-build-artifacts": {
    "name": "Dune 构建产物",
    "description": "项目中的 _build 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.elixir-build-artifacts": {
    "name": "Elixir 构建产物",
    "description": "Mix 编译输出与语言服务缓存",
    "impact": "Elixir 源码和 mix.exs 会保留；工具会重新生成缓存。"
  },
  "project.flutter-build-artifacts": {
    "name": "Flutter 构建产物",
    "description": "Flutter 与 Dart 项目的构建输出和工具缓存",
    "impact": "项目源码会保留；Flutter 工具会重新生成相关目录。"
  },
  "project.godot-build-artifacts": {
    "name": "Godot 构建产物",
    "description": "Godot 项目生成的导入与编辑器缓存",
    "impact": "项目资源与配置会保留；重新打开项目时会再次导入。"
  },
  "project.gradle-build-artifacts": {
    "name": "Gradle 构建产物",
    "description": "Gradle 项目的 build 输出与项目级缓存",
    "impact": "源码与构建脚本会保留；下次构建会重新生成内容。"
  },
  "project.haskell-build-artifacts": {
    "name": "Haskell 构建产物",
    "description": "Stack 与 Cabal 项目的本地构建目录",
    "impact": "Haskell 源码和项目配置会保留；下次构建需要重新编译。"
  },
  "project.jupyter-build-artifacts": {
    "name": "Jupyter 笔记本检查点",
    "description": "Jupyter 在笔记本旁自动生成的检查点目录",
    "impact": "笔记本会保留；继续编辑时 Jupyter 会重新生成检查点。"
  },
  "project.leiningen-build-artifacts": {
    "name": "Leiningen 构建产物",
    "description": "项目中的 target 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.maven-build-artifacts": {
    "name": "Maven 构建产物",
    "description": "Maven 项目 target 目录中的编译输出",
    "impact": "源码与 pom.xml 会保留；下次构建需要重新编译。"
  },
  "project.meson-build-artifacts": {
    "name": "Meson 构建产物",
    "description": "项目中的 builddir 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.mill-build-artifacts": {
    "name": "Mill 构建产物",
    "description": "项目中的 out 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.node-build-artifacts": {
    "name": "Node.js 构建产物",
    "description": "Node.js 项目的依赖目录与框架构建缓存",
    "impact": "源代码和锁文件会保留；依赖与缓存需要重新安装或生成。"
  },
  "project.pants-workdir": {
    "name": "Pants 工作目录",
    "description": "项目中的 .pants.d 构建工作目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.pixi-build-artifacts": {
    "name": "Pixi 项目环境",
    "description": "根据 Pixi 项目清单生成的本地环境目录",
    "impact": "源码、pixi.toml 与锁文件会保留；环境需要重新恢复。"
  },
  "project.python-build-artifacts": {
    "name": "Python 构建产物",
    "description": "Python 项目的测试、类型检查与字节码缓存",
    "impact": "源码与虚拟环境不会被删除；工具会按需重新生成缓存。"
  },
  "project.rails-cache": {
    "name": "Rails 缓存",
    "description": "项目中的 tmp/cache 临时缓存",
    "impact": "源代码会保留；Rails 会按需重新生成缓存。"
  },
  "project.react-native-build-artifacts": {
    "name": "React Native 构建产物",
    "description": "React Native 项目的 Android、iOS、Expo 与 Metro 缓存",
    "impact": "项目源代码会保留；后续移动端构建会重新生成缓存。"
  },
  "project.rebar-build-artifacts": {
    "name": "Rebar3 构建产物",
    "description": "项目中的 _build 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.rust-build-artifacts": {
    "name": "Rust 构建产物",
    "description": "Cargo 项目中的 target 与跨平台编译缓存",
    "impact": "源代码和 Cargo 配置会保留；下次构建需要重新编译。"
  },
  "project.sbt-build-artifacts": {
    "name": "SBT 构建产物",
    "description": "SBT 项目的 target 编译输出",
    "impact": "Scala 源码和构建定义会保留；下次构建需要重新编译。"
  },
  "project.swift-build-artifacts": {
    "name": "Swift 构建产物",
    "description": "Swift Package Manager 生成的 .build 目录",
    "impact": "Package.swift 和源码会保留；依赖与目标需要重新构建。"
  },
  "project.terraform-build-artifacts": {
    "name": "Terraform 工具目录",
    "description": "Terraform 项目下载的 Provider 与模块工作目录",
    "impact": "配置、状态和锁文件会保留；下次初始化可能重新下载依赖。"
  },
  "project.unity-build-artifacts": {
    "name": "Unity 构建产物",
    "description": "Unity 项目的 Library、Temp、Obj 与诊断目录",
    "impact": "Assets 和 ProjectSettings 会保留；重新打开项目可能需要较长时间重新导入。"
  },
  "project.unreal-build-artifacts": {
    "name": "Unreal 构建产物",
    "description": "Unreal 项目的二进制、中间文件与派生数据缓存",
    "impact": "项目内容与配置会保留；下次打开或构建会重新生成内容。"
  },
  "project.zig-build-artifacts": {
    "name": "Zig 构建产物",
    "description": "Zig 项目的本地编译缓存",
    "impact": "build.zig 和源码会保留；下次构建会重新编译。"
  },
  "special.additional-user-caches": {
    "name": "其他用户缓存",
    "description": "未单独列出的其他应用缓存",
    "impact": "默认不选择，并会跳过正在使用或无法安全检查的缓存；应用之后可能重新生成这些内容。"
  },
  "special.ai-cache-pytorch-hub-repositories": {
    "name": "PyTorch Hub 模型仓库缓存",
    "description": "PyTorch Hub 为加载预训练模型而下载的模型定义代码仓库",
    "impact": "只会移除你明确勾选的仓库缓存，不会清理检查点；再次加载相关模型时需要重新下载。"
  },
  "special.ai-model-comfyui": {
    "name": "ComfyUI 本地模型",
    "description": "ComfyUI 各安装实例、共享模型库和自定义路径中的模型权重与完整模型包。",
    "impact": "仅永久删除勾选的模型；可能影响运行中的任务及使用共享模型的其他应用。因占用或权限不足而删除失败的文件会跳过。请备份自行训练的权重；保留输入、输出和工作流。"
  },
  "special.ai-model-coqui-tts": {
    "name": "Coqui TTS 语音模型",
    "description": "Coqui TTS 下载的语音合成与声码器模型",
    "impact": "只会移除你明确勾选的模型；再次合成语音时需要重新下载。"
  },
  "special.ai-model-gpt4all": {
    "name": "GPT4All 本地模型",
    "description": "GPT4All 默认下载目录中的 GGUF 大语言模型",
    "impact": "请先关闭 GPT4All；只会移除你明确勾选的模型，不会清理聊天或本地文档。"
  },
  "special.ai-model-hugging-face": {
    "name": "Hugging Face 本地模型",
    "description": "Hugging Face Hub 下载到本机的模型权重与快照",
    "impact": "只会移除你明确勾选的模型；相关应用下次使用时需要重新下载。"
  },
  "special.ai-model-jan": {
    "name": "Jan 本地模型",
    "description": "Jan 数据目录中由应用管理的本地模型",
    "impact": "请先关闭 Jan；只会移除你明确勾选的模型，不会清理对话、助手、设置或日志。"
  },
  "special.ai-model-keras": {
    "name": "Keras 预训练模型",
    "description": "Keras Applications 自动下载的预训练权重",
    "impact": "只会移除你明确勾选的权重，不会清理 Keras 数据集；再次使用时需要重新下载。"
  },
  "special.ai-model-lm-studio": {
    "name": "LM Studio 本地模型",
    "description": "LM Studio 模型目录中的大语言模型和量化权重",
    "impact": "请先关闭 LM Studio；只会移除你明确勾选的模型，之后需要重新下载。"
  },
  "special.ai-model-modelscope": {
    "name": "ModelScope 本地模型",
    "description": "魔搭社区 SDK、FunASR、Qwen 与相关框架下载的模型仓库",
    "impact": "只会移除你明确勾选的模型，不会清理数据集或训练结果；再次使用时需要重新下载。"
  },
  "special.ai-model-ollama": {
    "name": "Ollama 本地模型库",
    "description": "已下载 Ollama 模型包含的文件",
    "impact": "Ollama 的多个模型会共用文件，因此所选模型库需要整体清理。请先关闭 Ollama，之后需要重新下载模型。"
  },
  "special.ai-model-openai-clip": {
    "name": "OpenAI CLIP 视觉模型",
    "description": "OpenAI CLIP 自动下载的图文理解模型权重",
    "impact": "只会移除你明确勾选的模型；再次使用 CLIP 时需要重新下载。"
  },
  "special.ai-model-pytorch": {
    "name": "PyTorch Hub 模型",
    "description": "PyTorch Hub 下载的模型检查点与权重文件",
    "impact": "只会移除你明确勾选的检查点；相关程序下次运行时可能重新下载。"
  },
  "special.ai-model-tensorflow-hub": {
    "name": "TensorFlow Hub 模型",
    "description": "TensorFlow Hub 下载并解压到本机的模型模块",
    "impact": "只会移除你明确勾选的模块；相关程序下次运行时需要重新下载并解压。"
  },
  "special.ai-model-whisper": {
    "name": "Whisper 语音识别模型",
    "description": "OpenAI Whisper 下载到本机的语音识别模型权重",
    "impact": "只会移除你明确勾选的模型；再次转写时需要重新下载。"
  },
  "special.codex-archived-sessions": {
    "name": "较早的 Codex 归档会话",
    "description": "超过 30 天未修改的 Codex 已归档对话记录",
    "impact": "只会永久移除明确选择的归档会话；清理后无法再次打开或恢复。"
  },
  "special.conda-cache": {
    "name": "Conda 下载缓存",
    "description": "Conda 检测到的已下载软件包和临时数据",
    "impact": "不会删除环境或已安装的软件包，之后可能重新下载这些文件。"
  },
  "special.docker-build-cache": {
    "name": "Docker 构建缓存",
    "description": "Docker 标记为未使用且未被镜像共享的构建缓存",
    "impact": "不会删除镜像、容器、网络或卷；后续构建可能重新下载或生成缓存。"
  },
  "special.dropbox-cache": {
    "name": "Dropbox 临时缓存",
    "description": "根据 Dropbox 账户位置发现的上传、下载和恢复临时文件",
    "impact": "需要完全退出 Dropbox；同步文件和账户设置会保留，临时文件之后可能重新生成。"
  },
  "special.iqiyi-offline-videos": {
    "name": "爱奇艺离线视频",
    "description": "爱奇艺已下载的离线视频及对应下载记录",
    "impact": "将永久删除所有已完成的离线视频；之后需要重新下载。不会删除账号或观看历史。"
  },
  "special.iqiyi-playback-cache": {
    "name": "爱奇艺播放缓存",
    "description": "临时播放数据和广告缓存，不含离线下载目录",
    "impact": "清理后可能需要重新缓冲视频；不会删除登录信息或离线下载。默认不勾选。"
  },
  "special.macos-universal-binaries": {
    "name": "通用二进制文件",
    "description": "兼容应用中额外包含的 Intel 或 Apple 芯片代码",
    "impact": "会保留当前 Mac 需要的代码，并在清理前后检查应用。正在运行或无法安全修改的应用会被跳过。重新安装或更新应用可恢复对两种处理器的支持。"
  },
  "special.qqlive-offline-videos": {
    "name": "腾讯视频离线视频",
    "description": "腾讯视频已下载的离线视频及对应下载记录",
    "impact": "将永久删除所有已完成的离线视频；之后需要重新下载。不会删除账号或观看历史。"
  },
  "special.qqlive-playback-cache": {
    "name": "腾讯视频播放缓存",
    "description": "播放时生成的临时 HLS 片段，不含离线下载列表中的视频",
    "impact": "清理后可能需要重新缓冲视频；不会删除登录信息或已记录的离线下载。默认不勾选。"
  },
  "special.rust-toolchains": {
    "name": "附加 Rust 工具链",
    "description": "未被默认、当前活动、目录覆盖或已发现项目配置使用的 Rust 版本",
    "impact": "只会通过 rustup 卸载明确选择的版本；仍需要这些版本的项目之后必须重新下载。"
  },
  "special.windows-defender-cache": {
    "name": "Microsoft Defender 缓存",
    "description": "Windows 可清理的 Defender 临时数据",
    "impact": "不会删除保护设置、隔离内容和当前安全定义。"
  },
  "special.windows-delivery-optimization": {
    "name": "传递优化文件",
    "description": "Windows 不再需要的更新传递缓存",
    "impact": "不会删除已安装的更新，之后可能重新下载部分更新数据。"
  },
  "special.windows-internet-cache": {
    "name": "Internet 临时文件",
    "description": "Windows 可清理的临时网络数据",
    "impact": "不会删除密码和浏览历史，部分页面之后需要重新加载。"
  },
  "special.windows-previous-installations": {
    "name": "以前的 Windows 安装",
    "description": "升级到新版 Windows 后保留在 Windows.old 中的旧系统数据",
    "impact": "清理后将永久删除以前的系统安装，无法再回退到旧版 Windows。"
  },
  "special.windows-recycle-bin": {
    "name": "回收站",
    "description": "当前账户在 Windows 回收站中的所有项目",
    "impact": "清空后这些文件和文件夹将无法从回收站恢复；此项不会默认勾选。"
  },
  "special.windows-system-logs": {
    "name": "Windows 日志文件",
    "description": "Windows 目录下 Panther、Logs 和 System32\\LogFiles 中超过 3 天的安装、升级和诊断日志",
    "impact": "只处理固定系统日志目录和日志类型；占用中或当前账户无权访问的文件会被跳过。 Windows 实时跟踪备份 WMI\\RtBackup 会保留。"
  },
  "special.windows-system-temp": {
    "name": "系统临时文件",
    "description": "清理 SystemTemp 中超过 7 天的文件。",
    "impact": "保留近期文件，跳过无法删除的文件，可能需要管理员权限。"
  },
  "special.windows-update-cleanup": {
    "name": "Windows 更新清理",
    "description": "Windows 可清理的旧版更新文件",
    "impact": "已安装的更新会保留；清理旧文件后，部分更新可能无法回退。"
  },
  "special.xcode-archives": {
    "name": "Xcode 应用归档",
    "description": "用于发布、导出和符号化崩溃日志的 Xcode Archives",
    "impact": "仅供查看，不会加入清理；请在确认不再需要分发和符号文件后，通过 Xcode Organizer 管理。"
  },
  "special.xcode-device-support": {
    "name": "Xcode 设备支持文件",
    "description": "Xcode 为真机调试准备的系统支持文件",
    "impact": "再次调试对应系统版本的设备时，Xcode 需要重新准备支持文件。"
  },
  "special.xcode-simulator-runtime": {
    "name": "Xcode 模拟器运行时",
    "description": "Xcode 安装的 iOS、watchOS、tvOS 与 visionOS 模拟运行环境",
    "impact": "移除后将无法运行对应系统版本的模拟器，需要时可通过 Xcode 重新下载。"
  },
  "special.youku-offline-videos": {
    "name": "优酷离线视频",
    "description": "优酷已下载的离线视频及对应下载任务",
    "impact": "将永久删除所有已完成的离线视频；之后需要重新下载。不会删除账号或观看历史。"
  },
  "special.youku-playback-cache": {
    "name": "优酷播放缓存",
    "description": "优酷缓存目录中的临时播放数据",
    "impact": "清理后可能需要重新缓冲视频；不会删除登录信息或离线下载。默认不勾选。"
  },
  "system.crash-dumps": {
    "name": "应用崩溃转储（30 天前）",
    "description": "CrashDumps 目录中超过 30 天的 .dmp 崩溃转储文件",
    "impact": "只删除旧 .dmp 文件，目录里的其他内容和最近 30 天的转储会保留；清理后无法再使用这些转储排查历史崩溃，删除不可恢复。"
  },
  "system.directx-shader-cache": {
    "name": "显卡着色器缓存",
    "description": "DirectX、NVIDIA、AMD、Intel 的着色器编译缓存",
    "impact": "缓存会在下次启动游戏或图形程序时重新编译，首次启动可能变慢或短暂卡顿；不影响游戏存档与驱动设置。"
  },
  "system.error-reports": {
    "name": "历史 Windows 错误报告",
    "description": "当前用户 WER 归档和临时目录中超过 30 天的报告文件",
    "impact": "不清理等待提交的 ReportQueue 队列；超过 30 天的报告删除后无法再用于排查历史故障。"
  },
  "system.stale-partial-downloads": {
    "name": "过期的未完成下载",
    "description": "下载目录中超过 7 天的未完成下载临时文件",
    "impact": "只匹配 .crdownload/.download/.partial/.part；清理后这些下载无法续传，需要重新下载。"
  },
  "system.thumbnail-cache": {
    "name": "缩略图与图标缓存",
    "description": "资源管理器生成的缩略图和图标数据库",
    "impact": "原文件不受影响；清理后首次打开图片较多的文件夹时会重新生成缩略图和图标。"
  },
  "system.user-temp": {
    "name": "旧的临时文件",
    "description": "临时目录中超过 7 天的常见临时文件（.tmp/.temp/.cache 等）",
    "impact": "保留临时目录中的 .dmp 崩溃转储及最近 7 天的文件。自动跳过链接、自动恢复与安装文件以及占用中的文件。TEMP 指向用户目录、桌面或系统目录等危险位置时会自动跳过并记录原因。"
  }
};

export const CLEANUP_ACTION_MESSAGES: Record<string, string> = {
  "blocked": "请关闭相关应用后重试",
  "previewed": "检查完成，未删除任何文件",
  "completed": "清理完成",
  "partial": "正在使用或无权限的文件已安全跳过",
  "failed": "清理未能完成，没有删除其他文件"
};

// 左侧分栏标题（来自 cleanup.categoryTitles，按结果分组 id 索引）。
export const CLEANUP_GROUP_TITLES: Record<string, string> = {
  "custom": "自定义清理",
  "system": "系统缓存",
  "userCache": "用户缓存文件",
  "application": "应用缓存",
  "browser": "浏览器数据",
  "development": "开发工具",
  "project": "项目构建产物",
  "xcode": "Xcode 数据",
  "applicationOptimization": "应用优化",
  "ai": "AI 模型与缓存",
  "container": "容器缓存"
};

// 新增清理项文案已合并到 CLEANUP_RULE_TEXT；保留此合并调用兼容旧导入。
Object.assign(CLEANUP_RULE_TEXT, EXTRA_RULE_TEXT);
