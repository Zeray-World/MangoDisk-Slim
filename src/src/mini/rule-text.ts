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
  "app.apple-mail-cache": {
    "name": "Apple 邮件缓存",
    "description": "邮件应用生成的临时缓存",
    "impact": "邮件、附件和账户设置会保留；关闭邮件后清理。"
  },
  "app.baidu-netdisk-rendering-cache": {
    "name": "百度网盘渲染缓存",
    "description": "百度网盘界面生成的可重建网页、代码、GPU 与着色器缓存",
    "impact": "不会删除网盘文件、账号与传输数据库、同步状态、设置或浏览器存储；关闭百度网盘后清理。"
  },
  "app.battlenet-cache": {
    "name": "Battle.net 缓存",
    "description": "Battle.net 使用的启动器下载内容、Blizzard 临时文件和界面渲染缓存",
    "impact": "需要关闭 Battle.net 和 Agent；账户、浏览器会话、启动器设置、已安装游戏、下载和补丁状态会保留，界面内容之后可能重新下载。"
  },
  "app.blender-cache": {
    "name": "Blender 预览缓存",
    "description": "Blender 生成的缩略图和渲染预览",
    "impact": "项目文件和已保存的渲染图会保留；关闭 Blender 后清理。"
  },
  "app.cargo-cache": {
    "name": "Cargo 下载缓存",
    "description": "Cargo 下载的 crate 源码和 Git 仓库缓存",
    "impact": "工具链和项目会保留；后续构建可能重新下载。"
  },
  "app.chatgpt-cache": {
    "name": "ChatGPT / Codex 桌面端渲染缓存",
    "description": "Codex 桌面端 WebView 的渲染、GPU、Service Worker 等缓存（日志已拆分）",
    "impact": "不包含日志、对话、项目与登录凭据；需关闭应用后清理，缓存会在下次启动时重建。"
  },
  "app.chrome-cache": {
    "name": "Chrome 渲染缓存",
    "description": "Chrome 生成的网页和图形渲染缓存",
    "impact": "书签、密码和浏览记录会保留；关闭 Chrome 后清理。"
  },
  "app.clash-verge-diagnostic-cache": {
    "name": "Clash Verge 诊断日志",
    "description": "Clash Verge 生成的诊断日志数据",
    "impact": "不会删除订阅配置、代理设置、运行组件、GeoIP 数据或浏览器存储；关闭 Clash Verge 后清理。"
  },
  "app.claude-cache": {
    "name": "Claude 应用缓存",
    "description": "Claude Desktop 生成的可重建网页、代码、GPU、着色器、字典与分区缓存",
    "impact": "不会删除会话、凭据、本地 Agent 工作、配置、浏览器存储、日志或扩展；关闭 Claude 后清理。"
  },
  "app.codex-diagnostic-cache": {
    "name": "较早的 Codex 崩溃报告",
    "description": "超过 7 天未修改的 Codex 待处理崩溃报告",
    "impact": "不会删除对话、项目、凭据、设置或近期报告；关闭 Codex 与 ChatGPT 后清理。"
  },
  "app.codex-diagnostic-logs": {
    "name": "Codex 桌面端历史诊断日志",
    "description": "Codex 桌面端 Logs 目录中超过 30 天的 .log 日志",
    "impact": "不影响对话、项目、凭据和用户目录下的 .codex 数据，只损失过期排障信息。"
  },
  "app.core-device-cache": {
    "name": "CoreDevice 设备缓存",
    "description": "Apple 设备连接服务生成的本地缓存",
    "impact": "不会删除设备备份；下次连接设备时可能重新建立缓存。"
  },
  "app.dingtalk-content-cache": {
    "name": "钉钉内容缓存",
    "description": "钉钉标记为可清理的微应用、临时图片、卡片、主题与网页资源缓存",
    "impact": "不会删除聊天、数据库、下载文件、设置或账号；钉钉重启后可能重新下载部分缓存内容。"
  },
  "app.dingtalk-diagnostic-cache": {
    "name": "钉钉日志与图片缓存",
    "description": "钉钉的诊断日志和临时图片缓存",
    "impact": "聊天、下载文件和账号数据会保留；关闭钉钉后清理。"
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
  "app.docker-build-cache": {
    "name": "Docker 构建缓存",
    "description": "BuildKit 保存的中间构建层缓存",
    "impact": "运行中的容器和镜像会保留；后续构建可能重新执行。"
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
  "app.electron-productivity-cache": {
    "name": "Electron 应用渲染缓存",
    "description": "Notion、Obsidian、Insomnia 和 GitHub Desktop 的渲染缓存与日志",
    "impact": "文档、工作区、登录数据和设置会保留；关闭相关应用后清理。"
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
  "app.figma-cache": {
    "name": "Figma 应用缓存",
    "description": "Figma 桌面应用的网页、脚本和图形渲染缓存",
    "impact": "不会删除本地草稿或设计文件；关闭 Figma 后清理。"
  },
  "app.firefox-cache": {
    "name": "Firefox 网络缓存",
    "description": "Firefox 生成的网页和启动缓存",
    "impact": "书签、密码和浏览记录会保留；关闭 Firefox 后清理。"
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
  "app.gimp-cache": {
    "name": "GIMP 预览缓存",
    "description": "GIMP 生成的画笔、调色板和图案预览",
    "impact": "图片和工具设置会保留；关闭 GIMP 后清理。"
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
  "app.google-updater-cache": {
    "name": "Google 更新器缓存",
    "description": "GoogleUpdater 下载的扩展更新与临时安装缓存",
    "impact": "不会卸载应用；需要更新时会重新下载对应内容。"
  },
  "app.gradle-cache": {
    "name": "Gradle 构建缓存",
    "description": "Gradle 生成的转换结果和构建缓存",
    "impact": "已下载的依赖和项目会保留；后续构建可能重新执行。"
  },
  "app.gtk-doc-cache": {
    "name": "GTK 文档缓存",
    "description": "GTK-Doc 生成的文档缓存",
    "impact": "源文件会保留；文档可重新生成。"
  },
  "app.iqiyi-rendering-cache": {
    "name": "爱奇艺界面缓存",
    "description": "爱奇艺生成的临时界面缓存",
    "impact": "不会删除离线视频、下载记录、账号或设置；关闭爱奇艺后清理。"
  },
  "app.iwork-cache": {
    "name": "iWork 应用缓存",
    "description": "Pages、Numbers 和 Keynote 生成的临时缓存",
    "impact": "文档、模板和自动存储内容会保留；关闭相关应用后清理。"
  },
  "app.jetbrains-cache": {
    "name": "JetBrains IDE 缓存",
    "description": "JetBrains IDE 的索引、网络和构建缓存",
    "impact": "项目、设置和插件会保留；关闭相关 IDE 后清理。"
  },
  "app.lark-renderer-cache": {
    "name": "飞书渲染缓存",
    "description": "飞书生成的可重建网页响应、代码、GPU、着色器与 Service Worker 缓存",
    "impact": "不会删除账号、消息、下载、工作区、浏览器存储或登录状态；关闭飞书后清理。"
  },
  "app.lm-studio-cache": {
    "name": "LM Studio 应用缓存",
    "description": "LM Studio 在 macOS 标准缓存目录中生成的内容",
    "impact": "不会删除模型、聊天或旧版数据目录；关闭 LM Studio 后清理。"
  },
  "app.lobsterai-update-cache": {
    "name": "LobsterAI 更新缓存",
    "description": "LobsterAI 保留的自动更新磁盘映像",
    "impact": "不会删除技能、集成、本地数据库或设置；移除的更新包可能需要重新下载。"
  },
  "app.manus-rendering-cache": {
    "name": "Manus 渲染缓存",
    "description": "Manus 生成的可重建网页、代码、GPU、着色器与字典缓存",
    "impact": "不会删除任务、本地文件、凭据、设置、Cookie 或浏览器存储；关闭 Manus 后清理。"
  },
  "app.manus-update-cache": {
    "name": "Manus 已下载更新",
    "description": "Manus 缓存的桌面更新安装包与待更新元数据",
    "impact": "不会删除任务、本地文件、凭据、设置或已安装应用；更新包之后可能需要重新下载。"
  },
  "app.maven-cache": {
    "name": "Maven 旧依赖缓存",
    "description": "Maven 本地仓库中长期未使用的依赖",
    "impact": "项目和设置会保留；后续构建可能重新下载依赖。"
  },
  "app.media-analysis-cache": {
    "name": "媒体分析缓存",
    "description": "照片和媒体分析服务在沙盒内生成的缓存与临时文件",
    "impact": "不会删除照片或视频；后台分析服务可能重新生成部分内容。"
  },
  "app.media-cache": {
    "name": "影音应用缓存",
    "description": "音乐、播客和视频播放器生成的标准系统缓存",
    "impact": "不会删除资料库、离线内容或媒体文件；关闭相关应用后清理。"
  },
  "app.minecraft-cache": {
    "name": "Minecraft 旧日志",
    "description": "Minecraft 的旧日志和崩溃报告",
    "impact": "游戏版本和模组会保留；关闭 Minecraft 后清理。"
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
  "app.npm-cache": {
    "name": "npm 下载缓存",
    "description": "npm 下载的软件包归档缓存",
    "impact": "项目和 node_modules 会保留；后续安装可能重新下载。"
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
  "app.office-cache": {
    "name": "Microsoft Office 缓存",
    "description": "Word、Excel 与 PowerPoint 的标准应用缓存",
    "impact": "不会删除文档、自动恢复或云端同步内容；关闭 Office 应用后清理。"
  },
  "app.ollama-update-cache": {
    "name": "Ollama 已下载更新",
    "description": "Ollama 已下载且超过 7 天的 macOS 更新压缩包",
    "impact": "不会删除模型、清单、设置、账号或已安装应用；移除的更新可能需要重新下载。"
  },
  "app.outlook-cache": {
    "name": "Outlook 缓存",
    "description": "Outlook 生成的临时缓存",
    "impact": "邮件、附件和账户数据会保留；关闭 Outlook 后清理。"
  },
  "app.parallels-windows-image-cache": {
    "name": "Parallels Windows 镜像",
    "description": "Parallels Desktop 下载并保留的旧版 Windows ESD 安装镜像",
    "impact": "不会删除虚拟机、快照、配置或用户文件；移除的安装镜像可能需要重新下载。"
  },
  "app.pip-cache": {
    "name": "pip 下载缓存",
    "description": "pip 下载的 wheel 和源码包缓存",
    "impact": "已安装的软件包和虚拟环境会保留；后续安装可能重新下载。"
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
  "app.qq-cache": {
    "name": "QQ 应用缓存",
    "description": "QQ 生成的可重建网页、代码、GPU、着色器与分区渲染缓存",
    "impact": "不会删除账号、消息、文件、组件包、浏览器数据或登录状态；关闭 QQ 后清理。"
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
  "app.qq-update-cache": {
    "name": "QQ 已下载更新",
    "description": "QQ 解压热更新组件后保留的旧版更新压缩包",
    "impact": "不会删除当前或待启用版本、账号、消息、文件或登录状态；移除的更新可能需要重新下载。"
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
  "app.qqlive-update-cache": {
    "name": "腾讯视频已下载更新",
    "description": "腾讯视频下载的待安装更新包与解压内容",
    "impact": "不会删除当前应用、离线视频、账号或观看历史；待安装更新会取消，但腾讯视频重启后可能自动重新下载。"
  },
  "app.qwenwork-cache": {
    "name": "QwenWork 渲染缓存",
    "description": "QwenWork 生成的可重建网页、代码、GPU、分区与诊断缓存",
    "impact": "不会删除账号、对话、工作区、生成文件或意识记忆；关闭 QwenWork 后清理。"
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
  "app.slack-cache": {
    "name": "Slack 应用缓存",
    "description": "Slack 生成的网页响应、脚本和图形渲染缓存",
    "impact": "不会删除工作区、消息或登录状态；关闭 Slack 后清理。"
  },
  "app.sogou-input-cache": {
    "name": "搜狗输入法缓存",
    "description": "搜狗输入法界面生成的网页响应与代码缓存",
    "impact": "不会删除用户词库、个性化数据、备份、设置、模型、组件、更新或浏览器存储；退出搜狗输入法相关进程后清理。"
  },
  "app.spotify-cache": {
    "name": "Spotify 播放缓存",
    "description": "Spotify 生成的流媒体播放缓存",
    "impact": "播放列表、下载歌曲和账号数据会保留；关闭 Spotify 后清理。"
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
  "app.teams-cache": {
    "name": "Microsoft Teams 缓存",
    "description": "新版与经典版 Teams 的网页和图形渲染缓存",
    "impact": "不会删除聊天、账号或下载文件；关闭 Teams 后清理。"
  },
  "app.teams-msix-cache": {
    "name": "Teams 渲染缓存",
    "description": "新版 Teams 的网页和图形渲染缓存",
    "impact": "聊天、下载文件和登录数据会保留；关闭 Teams 后清理。"
  },
  "app.telegram-cache": {
    "name": "Telegram 缓存",
    "description": "Telegram 生成的临时缓存",
    "impact": "消息、下载的媒体和账号数据会保留；关闭 Telegram 后清理。"
  },
  "app.telegram-temporary-cache": {
    "name": "Telegram 临时文件",
    "description": "Telegram Desktop 生成的通知图片、托盘图标、日历导出临时文件和崩溃转储",
    "impact": "需要完全退出 Telegram；账户、聊天、已下载媒体、设置和表情资源会保留。"
  },
  "app.tencent-lemon-cache": {
    "name": "腾讯柠檬缓存",
    "description": "腾讯柠檬主程序、状态监控与更新组件生成的可重建网络和远程配置缓存",
    "impact": "不会删除清理历史、扫描数据库、设置、监控状态、HTTP 数据、日志或启动配置；关闭腾讯柠檬和状态监控后清理。"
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
  "app.thunder-cache": {
    "name": "迅雷应用缓存",
    "description": "迅雷生成的可重建网络响应、临时文件、诊断与系统网络缓存",
    "impact": "不会删除下载任务、已下载文件、云盘数据库、账号、上传、偏好设置或浏览器存储；关闭迅雷后清理。"
  },
  "app.thunderbird-cache": {
    "name": "Thunderbird 缓存",
    "description": "Thunderbird 生成的临时缓存",
    "impact": "邮件、配置文件和登录数据会保留；关闭 Thunderbird 后清理。"
  },
  "app.utools-rendering-cache": {
    "name": "uTools 渲染缓存",
    "description": "uTools 生成的可重建网页、代码、GPU、着色器、分区与诊断缓存",
    "impact": "不会删除剪贴板历史、插件、数据库、设置或浏览器存储；关闭 uTools 后清理。"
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
  "app.vscode-cache": {
    "name": "VS Code 渲染缓存",
    "description": "VS Code 的渲染、图形和扩展包缓存",
    "impact": "设置、扩展和工作区会保留；关闭 VS Code 后清理。"
  },
  "app.wallpaper-agent-cache": {
    "name": "壁纸服务运行缓存",
    "description": "壁纸代理在沙盒内生成的运行缓存",
    "impact": "只处理 Caches 目录，不删除壁纸资源和系统设置中的预览封面。"
  },
  "app.wechat-cache": {
    "name": "微信应用缓存",
    "description": "微信生成的可重建网页、代码、GPU、着色器与 Service Worker 响应缓存",
    "impact": "不会删除账号、聊天、文件、小程序存储、浏览器数据或登录状态；关闭微信后清理。"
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
  "app.wecom-cache": {
    "name": "企业微信应用缓存",
    "description": "企业微信生成的可重建 CEF 网页、代码、GPU、着色器、组件与 Service Worker 响应缓存",
    "impact": "不会删除账号、消息、邮件、文档、下载、浏览器数据或登录状态；关闭企业微信后清理。"
  },
  "app.wecom-diagnostic-logs": {
    "name": "企业微信历史诊断日志",
    "description": "企业微信 Log 目录中超过 30 天的 .log / .xlog 日志",
    "impact": "不影响账号、消息、文档、下载与设置，只损失过期排障信息。"
  },
  "app.whatsapp-cache": {
    "name": "WhatsApp 缓存",
    "description": "WhatsApp 生成的临时缓存",
    "impact": "消息、附件和账号数据会保留；关闭 WhatsApp 后清理。"
  },
  "app.whatsapp-rendering-cache": {
    "name": "WhatsApp 渲染缓存",
    "description": "WhatsApp 生成的可重建 WebView2 内容、代码、GPU、着色器、组件、字典与响应缓存",
    "impact": "不会删除账号、消息、凭据、设置、历史记录、网络状态或浏览器存储；关闭 WhatsApp 后清理。"
  },
  "app.wine-prefix-cache": {
    "name": "Wine 临时文件",
    "description": "Wine 前缀中的 Windows 临时文件",
    "impact": "已安装的应用和配置会保留；正在使用的文件会跳过。"
  },
  "app.winget-diagnostic-logs": {
    "name": "WinGet 历史日志",
    "description": "WinGet 诊断目录 DiagOutputDir 中超过 30 天的 WinGet-*.log 日志",
    "impact": "只匹配第一层的旧日志；不会清理安装数据库、软件源、设置或安装包。"
  },
  "app.workbuddy-rendering-cache": {
    "name": "WorkBuddy 渲染缓存",
    "description": "WorkBuddy 生成的可重建网页、代码、GPU、着色器与分区缓存",
    "impact": "不会删除任务、项目、产物、数据库、技能、连接器、运行时、设置或浏览器状态；关闭 WorkBuddy 后清理。"
  },
  "app.wps-cache": {
    "name": "WPS Office 应用缓存",
    "description": "WPS Office 生成的可重建应用、系统网络与临时文件缓存",
    "impact": "不会删除文档、恢复数据、模板、云文件、账号、偏好设置或浏览器存储；关闭 WPS Office 后清理。"
  },
  "app.wps-diagnostic-cache": {
    "name": "WPS Office 诊断日志",
    "description": "WPS Office 生成的应用、渲染、云服务、工作区与崩溃诊断数据",
    "impact": "不会删除文档、恢复数据、模板、云文件、账号或设置；旧日志清理后不能再用于排查问题。"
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
  "app.xmind-rendering-cache": {
    "name": "Xmind 渲染缓存",
    "description": "Xmind 生成的可重建网页、代码、GPU、着色器与崩溃报告缓存",
    "impact": "不会删除思维导图、文档恢复缓存、设置、Cookie 或登录状态；关闭 Xmind 后清理。"
  },
  "app.yarn-cache": {
    "name": "Yarn 下载缓存",
    "description": "Yarn 下载的软件包缓存",
    "impact": "项目和 node_modules 会保留；后续安装可能重新下载。"
  },
  "app.ynote-cache": {
    "name": "有道云笔记缓存",
    "description": "有道云笔记生成的可重建界面缓存、诊断日志与已下载更新数据",
    "impact": "不会删除笔记、附件、备份、设置、浏览器存储或登录状态；关闭有道云笔记后清理。"
  },
  "app.youdao-translation-cache": {
    "name": "网易有道翻译缓存",
    "description": "网易有道翻译生成的临时翻译、图片、WebKit 与崩溃数据",
    "impact": "不会删除词典、历史记录、文档、偏好设置或账号状态；关闭网易有道翻译后清理。"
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
  "app.zoom-cache": {
    "name": "Zoom 应用缓存",
    "description": "Zoom 保存的临时文件",
    "impact": "不会删除录制、聊天文件或设置；关闭 Zoom 后清理。"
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
  "cc.abbyy-finereader-11-0-1": {
    "name": "ABBYY FineReader 11.0 · 日志与诊断文件",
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
    "name": "Ad-Aware SE Personal · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
  "cc.adobe-premiere-pro-cc-1": {
    "name": "Adobe Premiere Pro CC · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.adobe-premiere-pro-cc-2": {
    "name": "Adobe Premiere Pro CC · 缓存与日志",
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
  "cc.alcohol-120": {
    "name": "Alcohol 120% · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.amazon-kindle-for-pc-1": {
    "name": "Amazon Kindle for PC · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.amazon-kindle-for-pc-2": {
    "name": "Amazon Kindle for PC · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
  "cc.aol-instant-messenger-1": {
    "name": "AOL Instant Messenger · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.aol-instant-messenger-2": {
    "name": "AOL Instant Messenger · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "cc.ashampoo-burning-studio-10-1": {
    "name": "Ashampoo Burning Studio 10 · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.ashampoo-burning-studio-10-2": {
    "name": "Ashampoo Burning Studio 10 · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.ashampoo-burning-studio-11": {
    "name": "Ashampoo Burning Studio 11 · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
  "cc.avg-anti-spyware": {
    "name": "AVG Anti-Spyware · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.ca-anti-virus-1": {
    "name": "CA Anti-Virus · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.ca-anti-virus-2": {
    "name": "CA Anti-Virus · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.cdburnerxp": {
    "name": "CDBurnerXP · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.connectify-hotspot-1": {
    "name": "Connectify Hotspot · 日志与诊断文件",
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
  "cc.core-ftp": {
    "name": "Core FTP · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.daemon-tools-2": {
    "name": "Daemon Tools · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.driver-cleaner-pro": {
    "name": "Driver Cleaner Pro · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.evernote": {
    "name": "Evernote · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.ewido-anti-malware-log": {
    "name": "Ewido Anti-Malware (Log) · 日志与诊断文件",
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
  "cc.freemake-video-downloader": {
    "name": "Freemake Video Downloader · 日志与诊断文件",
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
  "cc.game-explorer": {
    "name": "Game Explorer · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.gom-player": {
    "name": "Gom Player · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.google-calendar-sync": {
    "name": "Google Calendar Sync · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
    "name": "HandBrake · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.i2p": {
    "name": "I2P · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.imesh": {
    "name": "iMesh · 缓存与临时文件",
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
  "cc.java-3": {
    "name": "Java · 日志与诊断文件",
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
    "name": "Kingsoft Office 2013 · 转储与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.kingsoft-office-2013-4": {
    "name": "Kingsoft Office 2013 · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
    "name": "Malwarebytes Anti-Malware · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.malwarebytes-anti-malware-2": {
    "name": "Malwarebytes Anti-Malware · 缓存与日志",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
  "cc.memory-dumps-1": {
    "name": "Memory Dumps · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.memory-dumps-2": {
    "name": "Memory Dumps · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.musicmatch-jukebox": {
    "name": "MusicMatch Jukebox · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.myspaceim": {
    "name": "MySpaceIM · 缓存与临时文件",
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
  "cc.oovoo": {
    "name": "ooVoo · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.openoffice-4-3": {
    "name": "OpenOffice 4 · 临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.openoffice-4-4": {
    "name": "OpenOffice 4 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.pando": {
    "name": "Pando · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.pdfcreator-1": {
    "name": "PDFCreator · 日志与诊断文件",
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
  "cc.photodex-proshow-producer-2": {
    "name": "Photodex ProShow Producer · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.picasa-3-1": {
    "name": "Picasa 3 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.picasa-3-2": {
    "name": "Picasa 3 · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.picasa-3-3": {
    "name": "Picasa 3 · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.picasa-3-4": {
    "name": "Picasa 3 · 临时备份文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-1": {
    "name": "Real Player · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-2": {
    "name": "Real Player · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-cloud-1": {
    "name": "Real Player Cloud · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.real-player-cloud-2": {
    "name": "Real Player Cloud · 日志与诊断文件",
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
  "cc.skype-for-desktop": {
    "name": "Skype for Desktop · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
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
  "cc.spybot-search-and-destroy": {
    "name": "SpyBot Search and Destroy · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.spyware-terminator": {
    "name": "Spyware Terminator · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.steam": {
    "name": "Steam · 转储与诊断文件",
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
    "name": "SUPERAntiSpyware · 转储与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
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
  "cc.utorrent-1": {
    "name": "uTorrent · 转储与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.ventrilo-server": {
    "name": "Ventrilo Server · 日志与诊断文件",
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
  "cc.windows-defender-2": {
    "name": "Windows Defender · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-error-reporting": {
    "name": "Windows Error Reporting · 缓存与临时文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-1": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-10": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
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
  "cc.windows-log-files-4": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-5": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-6": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.windows-log-files-7": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-8": {
    "name": "Windows Log Files · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.windows-log-files-9": {
    "name": "Windows Log Files · 缓存与日志",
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
  "cc.winpatrol": {
    "name": "WinPatrol · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.winzip": {
    "name": "WinZip · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.wondershare-video-converter-pro": {
    "name": "Wondershare Video Converter Pro · 缓存与日志",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.xfire": {
    "name": "Xfire · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.yahoo-messenger": {
    "name": "Yahoo Messenger · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.zonealarm-logs-1": {
    "name": "ZoneAlarm (Logs) · 日志与诊断文件",
    "description": "恢复的旧版深度清理项，可能包含临时、下载或未知用途文件；仅清理 30 天以上的文件，删除后不可恢复，执行前会要求确认。",
    "impact": "仅匹配超过 30 天的文件，清理后无法恢复，执行前必须经过风险确认；请先展开核对路径与说明。"
  },
  "cc.zonealarm-logs-2": {
    "name": "ZoneAlarm (Logs) · 日志与诊断文件",
    "description": "恢复的旧版历史日志清理项，只清理 30 天前的匹配日志/诊断文件。",
    "impact": "只匹配原规则限定的日志或诊断文件，并额外保留最近 30 天；不影响账号、设置与个人文件，过期日志仅损失排障信息。"
  },
  "cc.zune": {
    "name": "Zune · 缓存与临时文件",
    "description": "恢复的旧版缓存清理项，清理后缓存会按需重新生成，首次使用可能变慢。",
    "impact": "只清理原规则限定的缓存目录，可重新生成；不影响账号、设置与个人文件，首次使用可能略慢。"
  },
  "container.docker-desktop-diagnostic-cache": {
    "name": "Docker Desktop 旧日志",
    "description": "超过 7 天的宿主机与虚拟机诊断日志",
    "impact": "需要关闭 Docker Desktop；镜像、容器、卷、构建缓存、设置、项目、虚拟机磁盘和近期诊断信息会保留。"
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
  "dev.bun-cache": {
    "name": "Bun 软件包缓存",
    "description": "Bun 下载的软件包缓存",
    "impact": "项目和 Bun 设置会保留；后续安装可能重新下载软件包。"
  },
  "dev.cargo-cache": {
    "name": "Cargo 依赖缓存",
    "description": "Cargo 注册表下载缓存、解压源码与 rustup 未完成下载",
    "impact": "不再清理 .cargo/git，避免删除私有或本地 Git 依赖；清理后离线构建和下次构建需要重新下载 crate。"
  },
  "dev.cargo-extracted-sources": {
    "name": "Cargo 解压源码缓存",
    "description": "Cargo 为本地构建解压的依赖源码副本",
    "impact": "不会删除项目或已下载的依赖压缩包；后续构建可能重新解压或下载源码。"
  },
  "dev.ccache-cache": {
    "name": "ccache 编译缓存",
    "description": "ccache 保存的可重建编译结果",
    "impact": "源代码和 ccache 设置会保留；后续构建可能重新编译。"
  },
  "dev.cocoapods-cache": {
    "name": "CocoaPods 下载缓存",
    "description": "CocoaPods 保存的依赖下载缓存",
    "impact": "不会删除项目 Pods 目录或依赖声明；后续安装时可能重新下载。"
  },
  "dev.composer-cache": {
    "name": "Composer 缓存",
    "description": "Composer 下载的软件包和仓库元数据",
    "impact": "项目、凭据和配置会保留；后续使用可能重新下载。"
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
  "dev.deno-cache": {
    "name": "Deno 依赖缓存",
    "description": "Deno 下载的依赖和编译缓存",
    "impact": "项目和设置会保留；后续运行可能重新下载或编译。"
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
    "name": "Gradle 依赖缓存",
    "description": "Gradle 下载的依赖缓存、守护进程与工作器状态",
    "impact": "项目源码、构建脚本和 wrapper 不受影响；清理后离线构建和下次构建需要重新下载依赖。"
  },
  "dev.hex-cache": {
    "name": "Hex 软件包缓存",
    "description": "Hex 下载的软件包缓存",
    "impact": "凭据和配置会保留；关闭 Mix 任务后清理。"
  },
  "dev.homebrew-cache": {
    "name": "Homebrew 下载缓存",
    "description": "Homebrew 下载的软件包与源码归档",
    "impact": "不会卸载软件包；后续安装时可能重新下载。"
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
  "dev.mise-cache": {
    "name": "mise 缓存",
    "description": "mise 生成的临时元数据缓存",
    "impact": "已安装的工具和设置会保留；关闭 mise 后清理。"
  },
  "dev.node-gyp-cache": {
    "name": "node-gyp 构建缓存",
    "description": "Node.js 原生模块编译所需的头文件与临时构建缓存",
    "impact": "不会删除项目源码；后续编译原生模块时可能重新下载头文件。"
  },
  "dev.node-tooling-cache": {
    "name": "Node.js 工具链缓存",
    "description": "Corepack、nvm、Bun、node-gyp 与 Electron 下载的工具链缓存",
    "impact": "不会删除项目依赖；后续构建可能重新下载运行时或原生编译资源。"
  },
  "dev.npm-cache": {
    "name": "npm 下载缓存",
    "description": "npm 已下载的软件包缓存",
    "impact": "不会删除项目依赖，后续安装时可能重新下载。"
  },
  "dev.npx-cache": {
    "name": "npx 临时工具缓存",
    "description": "npx 临时下载和执行的软件包目录",
    "impact": "不会删除项目依赖；下次执行对应工具时可能重新下载。"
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
  "dev.pyinstaller-cache": {
    "name": "PyInstaller 二进制缓存",
    "description": "PyInstaller 为后续构建保存的已处理二进制副本",
    "impact": "不会删除项目、spec 文件或构建产物；后续构建可能需要重新处理二进制文件。"
  },
  "dev.python-cache": {
    "name": "Python 工具缓存",
    "description": "Python 开发工具保存的依赖下载与代码分析缓存",
    "impact": "不会删除虚拟环境或解释器；后续操作可能重新下载依赖。"
  },
  "dev.python-tooling-cache": {
    "name": "Python 工具链缓存",
    "description": "Poetry 与 pyenv-win 保存的包和安装缓存",
    "impact": "不会删除虚拟环境或已安装解释器；后续操作可能重新下载依赖。"
  },
  "dev.qclaw-compile-cache": {
    "name": "QClaw 编译缓存",
    "description": "QClaw 的 Node.js 运行时生成的模块编译缓存",
    "impact": "不会删除工作区、记忆、插件或设置；请先关闭 QClaw，清理后首次启动可能稍慢。"
  },
  "dev.qoder-rendering-cache": {
    "name": "Qoder 渲染缓存",
    "description": "Qoder 各版本生成的代码、扩展包、网页、GPU、着色器和诊断缓存",
    "impact": "不会删除项目、设置、扩展、备份、工作区或登录状态；关闭两个 Qoder 版本后清理。"
  },
  "dev.rubygems-cache": {
    "name": "RubyGems 下载缓存",
    "description": "RubyGems 下载的 .gem 安装包",
    "impact": "已安装的 gem 会保留；关闭 Ruby 工具后清理。"
  },
  "dev.sccache-cache": {
    "name": "sccache 编译缓存",
    "description": "sccache 为 Rust、C/C++ 等编译任务保存的可重建编译产物",
    "impact": "不会删除源代码或工具配置；后续构建可能重新编译。"
  },
  "dev.swiftpm-cache": {
    "name": "Swift Package Manager 缓存",
    "description": "Swift 包管理器保存的下载与解析缓存",
    "impact": "不会删除项目源码；后续构建可能重新解析和下载依赖。"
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
  "dev.vscode-cache": {
    "name": "VS Code 缓存",
    "description": "VS Code 的临时显示与编译代码数据、已下载扩展包和崩溃报告",
    "impact": "不会删除源码、设置、已安装扩展、工作区状态、账户或备份；关闭 VS Code 后清理，部分内容之后会重建或重新下载。"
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
  "dev.xcode-auxiliary-cache": {
    "name": "Xcode 文档与设备日志",
    "description": "超过 14 天的 Xcode 文档索引与 iOS、watchOS 设备日志",
    "impact": "不会删除源码或归档；旧文档索引可能在后续使用时重新生成。"
  },
  "dev.xcode-derived-data": {
    "name": "Xcode 构建缓存",
    "description": "Xcode DerivedData、索引与中间构建产物",
    "impact": "不会删除项目源码；下次构建与索引可能需要更长时间。"
  },
  "dev.xcode-simulator-cache": {
    "name": "Xcode 模拟器缓存",
    "description": "CoreSimulator 生成的缓存和临时文件",
    "impact": "模拟器设备、运行时和应用数据会保留；关闭 Xcode 与模拟器后清理。"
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
  "project.cocoapods-build-artifacts": {
    "name": "CocoaPods 项目依赖",
    "description": "由 Podfile 安装到项目中的 Pods 目录",
    "impact": "源码、Podfile 与锁文件会保留；需要再次执行依赖安装。"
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
  "system.aerial-video-downloads": {
    "name": "已下载的航拍视频",
    "description": "Apple 专用下载目录中已完成下载的航拍壁纸和屏幕保护视频",
    "impact": "已选择的壁纸和屏幕保护程序可能需要重新下载视频"
  },
  "system.apple-intelligence-cache": {
    "name": "Apple Intelligence 运行缓存",
    "description": "本地 Apple Intelligence 服务生成的临时数据",
    "impact": "不会删除模型或个人内容；后续功能启动时可能重新生成。"
  },
  "system.apple-media-cache": {
    "name": "Apple 媒体服务缓存",
    "description": "App Store、音乐等 Apple 媒体服务使用的临时数据",
    "impact": "不会删除购买记录或媒体资料库；后续访问时可能重新加载。"
  },
  "system.crash-dumps": {
    "name": "应用崩溃转储（30 天前）",
    "description": "CrashDumps 目录中超过 30 天的 .dmp 崩溃转储文件",
    "impact": "只删除旧 .dmp 文件，目录里的其他内容和最近 30 天的转储会保留；清理后无法再使用这些转储排查历史崩溃，删除不可恢复。"
  },
  "system.darwin-user-cache": {
    "name": "长期未使用的系统缓存",
    "description": "当前用户超过 7 天未更新的系统临时缓存",
    "impact": "不会删除设置或个人文件，macOS 会在需要时重新生成缓存。"
  },
  "system.directx-shader-cache": {
    "name": "显卡着色器缓存",
    "description": "DirectX、NVIDIA、AMD、Intel 的着色器编译缓存",
    "impact": "缓存会在下次启动游戏或图形程序时重新编译，首次启动可能变慢或短暂卡顿；不影响游戏存档与驱动设置。"
  },
  "system.dns-cache": {
    "name": "DNS 查询缓存",
    "description": "名称解析服务保存的临时查询缓存",
    "impact": "网络配置会保留；后续查询会重新获取结果。"
  },
  "system.error-reports": {
    "name": "历史 Windows 错误报告",
    "description": "当前用户 WER 归档和临时目录中超过 30 天的报告文件",
    "impact": "不清理等待提交的 ReportQueue 队列；超过 30 天的报告删除后无法再用于排查历史故障。"
  },
  "system.font-cache": {
    "name": "字体缓存",
    "description": "Fontconfig 和字形渲染缓存",
    "impact": "已安装的字体会保留；首次使用时可能重新生成缓存。"
  },
  "system.geo-services-cache": {
    "name": "地图与定位缓存",
    "description": "地图和定位服务保存的地理数据缓存",
    "impact": "不会修改定位权限；后续使用地图服务时可能重新下载。"
  },
  "system.gtk-icon-cache": {
    "name": "GTK 图标缓存",
    "description": "GTK 生成的图标预览缓存",
    "impact": "已安装的图标主题会保留；需要时会重新生成。"
  },
  "system.help-cache": {
    "name": "macOS 帮助缓存",
    "description": "macOS 帮助中心使用的下载内容和搜索数据",
    "impact": "不会删除帮助设置；下次打开帮助中心时可能重新加载。"
  },
  "system.ios-firmware-downloads": {
    "name": "旧的 iPhone 和 iPad 固件下载",
    "description": "设备更新专用下载目录中超过七天的固件包，不包含设备备份",
    "impact": "以后更新或恢复设备可能需要重新下载固件。设备更新或恢复期间请勿清理"
  },
  "system.old-diagnostic-logs": {
    "name": "旧的诊断日志",
    "description": "超过 7 天未修改的用户级应用日志与崩溃诊断报告",
    "impact": "只清理历史诊断信息，不影响应用数据；近期日志会保留用于排查问题。"
  },
  "system.parsecd-cache": {
    "name": "系统建议索引缓存",
    "description": "macOS 智能建议服务生成的临时索引缓存",
    "impact": "不会删除个人文件；系统会根据使用情况重新生成索引。"
  },
  "system.quicklook-cache": {
    "name": "QuickLook 预览缓存",
    "description": "访达快速预览生成的缩略图与临时预览内容",
    "impact": "不会删除原文件；首次重新预览时可能需要短暂生成缩略图。"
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
    "impact": "只匹配常见临时扩展名并保留最近 7 天；自动跳过链接、自动恢复与安装文件以及占用中的文件。TEMP 指向用户目录、桌面或系统目录等危险位置时会自动跳过并记录原因。"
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
