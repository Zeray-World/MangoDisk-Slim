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
  "system.user-temp": {
    "name": "旧临时文件",
    "description": "系统和应用留下的旧临时文件",
    "impact": "占用中的文件会被跳过；应用需要时会重新创建临时内容。"
  },
  "system.darwin-user-cache": {
    "name": "长期未使用的系统缓存",
    "description": "当前用户超过 7 天未更新的系统临时缓存",
    "impact": "不会删除设置或个人文件，macOS 会在需要时重新生成缓存。"
  },
  "system.old-diagnostic-logs": {
    "name": "旧的诊断日志",
    "description": "超过 7 天未修改的用户级应用日志与崩溃诊断报告",
    "impact": "只清理历史诊断信息，不影响应用数据；近期日志会保留用于排查问题。"
  },
  "system.quicklook-cache": {
    "name": "QuickLook 预览缓存",
    "description": "访达快速预览生成的缩略图与临时预览内容",
    "impact": "不会删除原文件；首次重新预览时可能需要短暂生成缩略图。"
  },
  "system.help-cache": {
    "name": "macOS 帮助缓存",
    "description": "macOS 帮助中心使用的下载内容和搜索数据",
    "impact": "不会删除帮助设置；下次打开帮助中心时可能重新加载。"
  },
  "system.geo-services-cache": {
    "name": "地图与定位缓存",
    "description": "地图和定位服务保存的地理数据缓存",
    "impact": "不会修改定位权限；后续使用地图服务时可能重新下载。"
  },
  "system.apple-media-cache": {
    "name": "Apple 媒体服务缓存",
    "description": "App Store、音乐等 Apple 媒体服务使用的临时数据",
    "impact": "不会删除购买记录或媒体资料库；后续访问时可能重新加载。"
  },
  "system.parsecd-cache": {
    "name": "系统建议索引缓存",
    "description": "macOS 智能建议服务生成的临时索引缓存",
    "impact": "不会删除个人文件；系统会根据使用情况重新生成索引。"
  },
  "system.aerial-video-downloads": {
    "name": "已下载的航拍视频",
    "description": "Apple 专用下载目录中已完成下载的航拍壁纸和屏幕保护视频",
    "impact": "已选择的壁纸和屏幕保护程序可能需要重新下载视频"
  },
  "system.ios-firmware-downloads": {
    "name": "旧的 iPhone 和 iPad 固件下载",
    "description": "设备更新专用下载目录中超过七天的固件包，不包含设备备份",
    "impact": "以后更新或恢复设备可能需要重新下载固件。设备更新或恢复期间请勿清理"
  },
  "system.apple-intelligence-cache": {
    "name": "Apple Intelligence 运行缓存",
    "description": "本地 Apple Intelligence 服务生成的临时数据",
    "impact": "不会删除模型或个人内容；后续功能启动时可能重新生成。"
  },
  "system.thumbnail-cache": {
    "name": "文件预览缓存",
    "description": "浏览文件时生成的预览缓存",
    "impact": "不会删除原文件；下次浏览时会重新生成预览。"
  },
  "system.directx-shader-cache": {
    "name": "DirectX 着色器缓存",
    "description": "显卡驱动与应用生成的 DirectX 着色器编译缓存",
    "impact": "不会删除游戏或应用数据；首次启动图形应用时可能短暂重新编译。"
  },
  "system.crash-dumps": {
    "name": "崩溃转储",
    "description": "应用崩溃时生成的诊断文件",
    "impact": "清理后无法再用这些旧转储排查崩溃。"
  },
  "system.error-reports": {
    "name": "Windows 错误报告",
    "description": "Windows 为当前用户生成的旧错误诊断报告",
    "impact": "不会影响 Windows 运行，但已删除的报告无法再用于排查问题。"
  },
  "system.stale-partial-downloads": {
    "name": "过期的未完成下载",
    "description": "下载目录中超过 7 天的浏览器与下载工具临时文件",
    "impact": "清理后无法继续这些旧下载；近期任务和已完成文件不会受影响。"
  },
  "app.slack-cache": {
    "name": "Slack 应用缓存",
    "description": "Slack 生成的网页响应、脚本和图形渲染缓存",
    "impact": "不会删除工作区、消息或登录状态；关闭 Slack 后清理。"
  },
  "app.lark-renderer-cache": {
    "name": "飞书渲染缓存",
    "description": "飞书生成的可重建网页响应、代码、GPU、着色器与 Service Worker 缓存",
    "impact": "不会删除账号、消息、下载、工作区、浏览器存储或登录状态；关闭飞书后清理。"
  },
  "app.wechat-cache": {
    "name": "微信应用缓存",
    "description": "微信生成的可重建网页、代码、GPU、着色器与 Service Worker 响应缓存",
    "impact": "不会删除账号、聊天、文件、小程序存储、浏览器数据或登录状态；关闭微信后清理。"
  },
  "app.wecom-cache": {
    "name": "企业微信应用缓存",
    "description": "企业微信生成的可重建 CEF 网页、代码、GPU、着色器、组件与 Service Worker 响应缓存",
    "impact": "不会删除账号、消息、邮件、文档、下载、浏览器数据或登录状态；关闭企业微信后清理。"
  },
  "app.qq-cache": {
    "name": "QQ 应用缓存",
    "description": "QQ 生成的可重建网页、代码、GPU、着色器与分区渲染缓存",
    "impact": "不会删除账号、消息、文件、组件包、浏览器数据或登录状态；关闭 QQ 后清理。"
  },
  "app.qq-update-cache": {
    "name": "QQ 已下载更新",
    "description": "QQ 解压热更新组件后保留的旧版更新压缩包",
    "impact": "不会删除当前或待启用版本、账号、消息、文件或登录状态；移除的更新可能需要重新下载。"
  },
  "app.ollama-update-cache": {
    "name": "Ollama 已下载更新",
    "description": "Ollama 已下载且超过 7 天的 macOS 更新压缩包",
    "impact": "不会删除模型、清单、设置、账号或已安装应用；移除的更新可能需要重新下载。"
  },
  "app.parallels-windows-image-cache": {
    "name": "Parallels Windows 镜像",
    "description": "Parallels Desktop 下载并保留的旧版 Windows ESD 安装镜像",
    "impact": "不会删除虚拟机、快照、配置或用户文件；移除的安装镜像可能需要重新下载。"
  },
  "app.ynote-cache": {
    "name": "有道云笔记缓存",
    "description": "有道云笔记生成的可重建界面缓存、诊断日志与已下载更新数据",
    "impact": "不会删除笔记、附件、备份、设置、浏览器存储或登录状态；关闭有道云笔记后清理。"
  },
  "app.qqlive-rendering-cache": {
    "name": "腾讯视频界面缓存",
    "description": "腾讯视频桌面界面生成的临时图片、图标、网页、代码、GPU 与着色器数据",
    "impact": "不会删除运行组件、离线包、账号状态、设置或浏览器存储；关闭腾讯视频后清理。"
  },
  "app.qqlive-update-cache": {
    "name": "腾讯视频已下载更新",
    "description": "腾讯视频下载的待安装更新包与解压内容",
    "impact": "不会删除当前应用、离线视频、账号或观看历史；待安装更新会取消，但腾讯视频重启后可能自动重新下载。"
  },
  "app.youku-rendering-cache": {
    "name": "优酷界面缓存",
    "description": "优酷生成的网页、代码、图形与封面图片缓存",
    "impact": "不会删除离线视频、下载记录、账号或设置；关闭优酷后清理，图片可能重新下载。"
  },
  "app.iqiyi-rendering-cache": {
    "name": "爱奇艺界面缓存",
    "description": "爱奇艺生成的临时界面缓存",
    "impact": "不会删除离线视频、下载记录、账号或设置；关闭爱奇艺后清理。"
  },
  "app.flashvoice-cache": {
    "name": "FlashVoice 缓存",
    "description": "FlashVoice 生成的可重建 WebKit 或 WebView2 内容、代码、图形、组件与诊断缓存",
    "impact": "不会删除语音模型、录音、转写、设置或应用文件；关闭 FlashVoice 后清理。"
  },
  "app.utools-rendering-cache": {
    "name": "uTools 渲染缓存",
    "description": "uTools 生成的可重建网页、代码、GPU、着色器、分区与诊断缓存",
    "impact": "不会删除剪贴板历史、插件、数据库、设置或浏览器存储；关闭 uTools 后清理。"
  },
  "app.baidu-netdisk-rendering-cache": {
    "name": "百度网盘渲染缓存",
    "description": "百度网盘界面生成的可重建网页、代码、GPU 与着色器缓存",
    "impact": "不会删除网盘文件、账号与传输数据库、同步状态、设置或浏览器存储；关闭百度网盘后清理。"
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
  "app.workbuddy-rendering-cache": {
    "name": "WorkBuddy 渲染缓存",
    "description": "WorkBuddy 生成的可重建网页、代码、GPU、着色器与分区缓存",
    "impact": "不会删除任务、项目、产物、数据库、技能、连接器、运行时、设置或浏览器状态；关闭 WorkBuddy 后清理。"
  },
  "app.clash-verge-diagnostic-cache": {
    "name": "Clash Verge 诊断日志",
    "description": "Clash Verge 生成的诊断日志数据",
    "impact": "不会删除订阅配置、代理设置、运行组件、GeoIP 数据或浏览器存储；关闭 Clash Verge 后清理。"
  },
  "app.youdao-translation-cache": {
    "name": "网易有道翻译缓存",
    "description": "网易有道翻译生成的临时翻译、图片、WebKit 与崩溃数据",
    "impact": "不会删除词典、历史记录、文档、偏好设置或账号状态；关闭网易有道翻译后清理。"
  },
  "app.gitmind-rendering-cache": {
    "name": "GitMind 渲染缓存",
    "description": "GitMind 生成的可重建 Electron 与 WebView2 内容、代码、GPU、着色器、组件和诊断缓存",
    "impact": "不会删除思维导图、凭据、历史记录、设置、浏览器存储或更新包；关闭 GitMind 后清理。"
  },
  "app.whatsapp-rendering-cache": {
    "name": "WhatsApp 渲染缓存",
    "description": "WhatsApp 生成的可重建 WebView2 内容、代码、GPU、着色器、组件、字典与响应缓存",
    "impact": "不会删除账号、消息、凭据、设置、历史记录、网络状态或浏览器存储；关闭 WhatsApp 后清理。"
  },
  "app.electron-updater-cache": {
    "name": "Electron 应用更新缓存",
    "description": "GoWhisper、WeFlow、GitMind、Qoder、LM Studio 与 WorkBuddy 保留的已下载更新安装包",
    "impact": "不会删除应用或应用数据；移除的更新包可能需要重新下载，清理前需关闭对应应用。"
  },
  "app.lobsterai-update-cache": {
    "name": "LobsterAI 更新缓存",
    "description": "LobsterAI 保留的自动更新磁盘映像",
    "impact": "不会删除技能、集成、本地数据库或设置；移除的更新包可能需要重新下载。"
  },
  "app.qwenwork-cache": {
    "name": "QwenWork 渲染缓存",
    "description": "QwenWork 生成的可重建网页、代码、GPU、分区与诊断缓存",
    "impact": "不会删除账号、对话、工作区、生成文件或意识记忆；关闭 QwenWork 后清理。"
  },
  "app.zenaion-cache": {
    "name": "ZenAion 应用缓存",
    "description": "ZenAion 生成的可重建元数据、日志、网页、代码、GPU、着色器与组件缓存",
    "impact": "不会删除身份、账号、记忆、技能、Agent 状态、设置或浏览器存储；关闭 ZenAion 及其 Agent 主机后清理。"
  },
  "app.xmind-rendering-cache": {
    "name": "Xmind 渲染缓存",
    "description": "Xmind 生成的可重建网页、代码、GPU、着色器与崩溃报告缓存",
    "impact": "不会删除思维导图、文档恢复缓存、设置、Cookie 或登录状态；关闭 Xmind 后清理。"
  },
  "app.dingtalk-content-cache": {
    "name": "钉钉内容缓存",
    "description": "钉钉标记为可清理的微应用、临时图片、卡片、主题与网页资源缓存",
    "impact": "不会删除聊天、数据库、下载文件、设置或账号；钉钉重启后可能重新下载部分缓存内容。"
  },
  "app.tencent-meeting-cache": {
    "name": "腾讯会议缓存",
    "description": "腾讯会议生成的可重建网络响应、网页代码、图形、着色器与诊断日志缓存",
    "impact": "不会删除账号、会议、录制、下载、模型、动态资源、数据库、首选项、HSTS 或浏览器存储；关闭腾讯会议后清理。"
  },
  "app.tencent-lemon-cache": {
    "name": "腾讯柠檬缓存",
    "description": "腾讯柠檬主程序、状态监控与更新组件生成的可重建网络和远程配置缓存",
    "impact": "不会删除清理历史、扫描数据库、设置、监控状态、HTTP 数据、日志或启动配置；关闭腾讯柠檬和状态监控后清理。"
  },
  "app.thunder-cache": {
    "name": "迅雷应用缓存",
    "description": "迅雷生成的可重建网络响应、临时文件、诊断与系统网络缓存",
    "impact": "不会删除下载任务、已下载文件、云盘数据库、账号、上传、偏好设置或浏览器存储；关闭迅雷后清理。"
  },
  "app.sogou-input-cache": {
    "name": "搜狗输入法缓存",
    "description": "搜狗输入法界面生成的网页响应与代码缓存",
    "impact": "不会删除用户词库、个性化数据、备份、设置、模型、组件、更新或浏览器存储；退出搜狗输入法相关进程后清理。"
  },
  "app.wps-cache": {
    "name": "WPS Office 应用缓存",
    "description": "WPS Office 生成的可重建应用、系统网络与临时文件缓存",
    "impact": "不会删除文档、恢复数据、模板、云文件、账号、偏好设置或浏览器存储；关闭 WPS Office 后清理。"
  },
  "app.wps-rendering-cache": {
    "name": "WPS Office 渲染缓存",
    "description": "WPS Office 网页界面生成的可重建网络响应与代码缓存",
    "impact": "不会删除文档、恢复数据、云文件、账号、Cookie、数据库或浏览器持久化状态；关闭 WPS Office 后清理。"
  },
  "app.wps-diagnostic-cache": {
    "name": "WPS Office 诊断日志",
    "description": "WPS Office 生成的应用、渲染、云服务、工作区与崩溃诊断数据",
    "impact": "不会删除文档、恢复数据、模板、云文件、账号或设置；旧日志清理后不能再用于排查问题。"
  },
  "app.wechat-rendering-cache": {
    "name": "微信渲染缓存",
    "description": "微信多个渲染分区生成的可重建网页、代码、GPU 与着色器缓存",
    "impact": "不会删除账号、消息、文件、历史记录、Cookie 或登录状态；关闭微信后清理。"
  },
  "app.qq-rendering-cache": {
    "name": "QQ 渲染缓存",
    "description": "Windows QQ 生成的临时网页、代码、图形、日志与崩溃报告数据",
    "impact": "不会删除账号、消息、文件、设置、浏览器存储或更新支持；关闭 QQ 后清理。"
  },
  "app.wecom-diagnostic-cache": {
    "name": "企业微信诊断日志",
    "description": "企业微信生成的加密诊断、网络、通话、框架与安装日志",
    "impact": "不会删除账号、消息、小程序、设置或应用数据；关闭企业微信后清理。"
  },
  "app.vesktop-cache": {
    "name": "Vesktop 缓存",
    "description": "Vesktop 的网页响应缓存和代码缓存。",
    "impact": "退出 Vesktop 后清理，保留登录状态、设置和主题。"
  },
  "app.discord-cache": {
    "name": "Discord 应用缓存",
    "description": "Discord 生成的网页响应、脚本和图形渲染缓存",
    "impact": "不会删除账号、聊天或登录状态；关闭 Discord 后清理。"
  },
  "app.signal-cache": {
    "name": "Signal 应用缓存",
    "description": "Signal Desktop 生成的可重建代码、图形、字典、日志与崩溃报告缓存",
    "impact": "不会删除账号、消息、附件、加密数据库、设置或登录状态；关闭 Signal 后清理。"
  },
  "app.postman-cache": {
    "name": "Postman 渲染缓存",
    "description": "Postman 生成的可重建网页、脚本、GPU 和分区渲染缓存",
    "impact": "不会删除工作区、请求、环境、Cookie 或登录状态；关闭 Postman 后清理。"
  },
  "app.notion-cache": {
    "name": "Notion 渲染缓存",
    "description": "Notion 生成的可重建网页、脚本、GPU、字典、日志与分区渲染缓存",
    "impact": "不会删除页面、离线内容、账号、Cookie、数据库、设置或登录状态；关闭 Notion 后清理。"
  },
  "app.notion-service-worker-cache": {
    "name": "Notion 网页响应缓存",
    "description": "Notion 渲染分区中的 Service Worker 响应缓存",
    "impact": "保留页面记录和账号数据；离线使用前，可能需要联网重新下载资源。请在关闭 Notion 后清理。"
  },
  "app.netease-music-playback-cache": {
    "name": "网易云音乐播放缓存",
    "description": "在线播放音乐时产生的临时音频缓存",
    "impact": "不删除已下载歌曲、歌单或账号；清理后播放可能需要重新加载。请先关闭网易云音乐。"
  },
  "app.netease-cloud-music-cache": {
    "name": "网易云音乐缓存",
    "description": "网易云音乐生成的可重建网页、脚本、GPU 与诊断日志缓存",
    "impact": "不会删除音乐下载、音频缓存、曲库数据、歌单、账号、Cookie 或设置；关闭网易云音乐后清理。"
  },
  "app.zoom-cache": {
    "name": "Zoom 应用缓存",
    "description": "Zoom 保存的临时文件",
    "impact": "不会删除录制、聊天文件或设置；关闭 Zoom 后清理。"
  },
  "app.teams-cache": {
    "name": "Microsoft Teams 缓存",
    "description": "新版与经典版 Teams 的网页和图形渲染缓存",
    "impact": "不会删除聊天、账号或下载文件；关闭 Teams 后清理。"
  },
  "app.chatgpt-cache": {
    "name": "ChatGPT / Codex 缓存",
    "description": "ChatGPT 与 Codex 桌面应用保存的可重建渲染缓存和诊断数据",
    "impact": "不会删除对话、项目、凭据、浏览器状态或登录状态；关闭 ChatGPT 与 Codex 后清理。"
  },
  "app.codex-diagnostic-cache": {
    "name": "较早的 Codex 崩溃报告",
    "description": "超过 7 天未修改的 Codex 待处理崩溃报告",
    "impact": "不会删除对话、项目、凭据、设置或近期报告；关闭 Codex 与 ChatGPT 后清理。"
  },
  "app.claude-cache": {
    "name": "Claude 应用缓存",
    "description": "Claude Desktop 生成的可重建网页、代码、GPU、着色器、字典与分区缓存",
    "impact": "不会删除会话、凭据、本地 Agent 工作、配置、浏览器存储、日志或扩展；关闭 Claude 后清理。"
  },
  "app.lm-studio-cache": {
    "name": "LM Studio 应用缓存",
    "description": "LM Studio 在 macOS 标准缓存目录中生成的内容",
    "impact": "不会删除模型、聊天或旧版数据目录；关闭 LM Studio 后清理。"
  },
  "app.figma-cache": {
    "name": "Figma 应用缓存",
    "description": "Figma 桌面应用的网页、脚本和图形渲染缓存",
    "impact": "不会删除本地草稿或设计文件；关闭 Figma 后清理。"
  },
  "app.adobe-media-cache": {
    "name": "Adobe 媒体缓存",
    "description": "Adobe 创意应用生成的媒体分析和预览缓存",
    "impact": "不会删除项目素材或预设；下次打开项目可能需要重新分析媒体。"
  },
  "app.office-cache": {
    "name": "Microsoft Office 缓存",
    "description": "Word、Excel 与 PowerPoint 的标准应用缓存",
    "impact": "不会删除文档、自动恢复或云端同步内容；关闭 Office 应用后清理。"
  },
  "app.media-cache": {
    "name": "影音应用缓存",
    "description": "音乐、播客和视频播放器生成的标准系统缓存",
    "impact": "不会删除资料库、离线内容或媒体文件；关闭相关应用后清理。"
  },
  "app.media-analysis-cache": {
    "name": "媒体分析缓存",
    "description": "照片和媒体分析服务在沙盒内生成的缓存与临时文件",
    "impact": "不会删除照片或视频；后台分析服务可能重新生成部分内容。"
  },
  "app.core-device-cache": {
    "name": "CoreDevice 设备缓存",
    "description": "Apple 设备连接服务生成的本地缓存",
    "impact": "不会删除设备备份；下次连接设备时可能重新建立缓存。"
  },
  "app.wallpaper-agent-cache": {
    "name": "壁纸服务运行缓存",
    "description": "壁纸代理在沙盒内生成的运行缓存",
    "impact": "只处理 Caches 目录，不删除壁纸资源和系统设置中的预览封面。"
  },
  "app.google-updater-cache": {
    "name": "Google 更新器缓存",
    "description": "GoogleUpdater 下载的扩展更新与临时安装缓存",
    "impact": "不会卸载应用；需要更新时会重新下载对应内容。"
  },
  "app.electron-cache": {
    "name": "桌面应用缓存",
    "description": "常用桌面应用产生的临时显示数据和日志",
    "impact": "不会删除账户、会话、数据库或本地文档；关闭相关应用后清理。"
  },
  "app.telegram-temporary-cache": {
    "name": "Telegram 临时文件",
    "description": "Telegram Desktop 生成的通知图片、托盘图标、日历导出临时文件和崩溃转储",
    "impact": "需要完全退出 Telegram；账户、聊天、已下载媒体、设置和表情资源会保留。"
  },
  "app.vlc-cache": {
    "name": "VLC 封面与崩溃缓存",
    "description": "VLC media player 生成的封面图片缓存和崩溃转储",
    "impact": "需要关闭 VLC；偏好设置、播放列表、媒体库和媒体文件会保留，封面之后可能重新提取或下载。"
  },
  "app.ea-rendering-cache": {
    "name": "EA app 渲染缓存",
    "description": "EA app 界面使用的临时浏览器缓存和 QML 编译缓存",
    "impact": "需要关闭 EA app；账户、已安装游戏、下载、离线状态和浏览器存储会保留，界面缓存之后会重建。"
  },
  "app.steam-rendering-cache": {
    "name": "Steam 界面渲染缓存",
    "description": "Steam 的 Chromium 界面使用的临时网页、代码、GPU 与着色器数据",
    "impact": "需要完全退出 Steam；账户、Cookie、历史、设置、已安装游戏、下载和游戏着色器缓存会保留，界面内容之后可能重新下载或编译。"
  },
  "app.battlenet-cache": {
    "name": "Battle.net 缓存",
    "description": "Battle.net 使用的启动器下载内容、Blizzard 临时文件和界面渲染缓存",
    "impact": "需要关闭 Battle.net 和 Agent；账户、浏览器会话、启动器设置、已安装游戏、下载和补丁状态会保留，界面内容之后可能重新下载。"
  },
  "app.spotify-rendering-cache": {
    "name": "Spotify 界面渲染缓存",
    "description": "Spotify 桌面界面生成的临时网页、代码、GPU 与着色器数据",
    "impact": "需要关闭 Spotify；账户、历史、设置、流媒体存储、离线下载和应用文件会保留，界面内容之后可能重新下载或编译。"
  },
  "app.dropbox-rendering-cache": {
    "name": "Dropbox 界面缓存",
    "description": "Dropbox 桌面界面生成的临时网页、代码、GPU 与着色器数据",
    "impact": "需要关闭 Dropbox；账户、同步文件、浏览器存储、会话、设置和同步恢复缓存会保留，界面内容之后可重新生成。"
  },
  "app.game-launcher-cache": {
    "name": "游戏启动器缓存",
    "description": "受支持的游戏启动器生成的可丢弃商店界面与网页缓存",
    "impact": "需要关闭对应启动器；账户、已安装游戏、下载、清单、补丁状态和安装包会保留，商店内容之后可能重新下载。"
  },
  "container.docker-desktop-rendering-cache": {
    "name": "Docker Desktop 界面缓存",
    "description": "Docker Desktop 控制面板生成的临时网页、代码、GPU 与着色器数据",
    "impact": "需要关闭 Docker Desktop；镜像、容器、卷、构建缓存、设置、项目、诊断、日志和虚拟机磁盘会保留，控制面板内容之后可重新生成。"
  },
  "container.docker-desktop-diagnostic-cache": {
    "name": "Docker Desktop 旧日志",
    "description": "超过 7 天的宿主机与虚拟机诊断日志",
    "impact": "需要关闭 Docker Desktop；镜像、容器、卷、构建缓存、设置、项目、虚拟机磁盘和近期诊断信息会保留。"
  },
  "app.douyin-live-updater-cache": {
    "name": "抖音直播伴侣更新缓存",
    "description": "抖音直播伴侣下载后留下的旧安装包",
    "impact": "不会卸载应用或删除直播内容；需要更新时会重新下载安装包。"
  },
  "app.wechat-diagnostic-cache": {
    "name": "微信日志与临时缓存",
    "description": "微信生成的诊断日志与临时显示数据；macOS 仅清理超过 7 天的日志文件",
    "impact": "不会删除消息、账号、插件或用户文件；关闭微信后清理。"
  },
  "browser.chrome-cache": {
    "name": "Chrome 缓存",
    "description": "Chrome 生成的临时网页、代码、GPU 与着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.uc-cache": {
    "name": "UC 浏览器缓存",
    "description": "UC 浏览器保存的临时网页、代码、GPU、着色器和组件下载缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 UC 浏览器后清理，缓存之后会按需重建或重新下载。"
  },
  "browser.360-speed-cache": {
    "name": "360 极速浏览器缓存",
    "description": "360 极速浏览器保存的临时网页、代码、GPU、着色器和组件下载缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 360 极速浏览器后清理，缓存之后会按需重建或重新下载。"
  },
  "browser.sogou-cache": {
    "name": "搜狗高速浏览器缓存",
    "description": "搜狗高速浏览器保存的临时网页、代码、GPU、Dawn 和着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭搜狗高速浏览器后清理，缓存之后会按需重建。"
  },
  "browser.360-safe-cache": {
    "name": "360 安全浏览器缓存",
    "description": "360 安全浏览器保存的临时网页、代码、GPU、Dawn 和着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 360 安全浏览器后清理，缓存之后会按需重建。"
  },
  "browser.2345-cache": {
    "name": "2345 浏览器缓存",
    "description": "2345 浏览器保存的临时网页、代码、GPU、Dawn 和着色器缓存",
    "impact": "不会清理 Cookie、密码、历史、扩展、书签、下载或会话；关闭 2345 浏览器后清理，缓存之后会按需重建。"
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
  "browser.chrome-offline-cache": {
    "name": "Chrome 离线缓存",
    "description": "Chrome 为加速访问或离线使用保存的网站数据",
    "impact": "不会删除密码、历史或书签；部分网站之后需要重新下载离线内容。"
  },
  "browser.brave-origin-cache": {
    "name": "Brave Origin 缓存",
    "description": "独立版 Brave Origin 保存的网页和启动临时文件。",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.brave-cache": {
    "name": "Brave 缓存",
    "description": "Brave 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.arc-cache": {
    "name": "Arc 缓存",
    "description": "Arc 保存的临时网页和启动文件",
    "impact": "不会清理空间、Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.vivaldi-cache": {
    "name": "Vivaldi 缓存",
    "description": "Vivaldi 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.chromium-cache": {
    "name": "Chromium 缓存",
    "description": "Chromium 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史、扩展或书签；关闭浏览器后清理，下次使用时会按需重建。"
  },
  "browser.firefox-cache": {
    "name": "Firefox 缓存",
    "description": "Firefox 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史或扩展数据；下次使用时会按需重建。"
  },
  "browser.opera-cache": {
    "name": "Opera 缓存",
    "description": "Opera 保存的临时网页和启动文件",
    "impact": "不会清理 Cookie、密码、历史或扩展数据；下次使用时会按需重建。"
  },
  "dev.xcode-derived-data": {
    "name": "Xcode 构建缓存",
    "description": "Xcode DerivedData、索引与中间构建产物",
    "impact": "不会删除项目源码；下次构建与索引可能需要更长时间。"
  },
  "dev.xcode-auxiliary-cache": {
    "name": "Xcode 文档与设备日志",
    "description": "超过 14 天的 Xcode 文档索引与 iOS、watchOS 设备日志",
    "impact": "不会删除源码或归档；旧文档索引可能在后续使用时重新生成。"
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
  "special.xcode-archives": {
    "name": "Xcode 应用归档",
    "description": "用于发布、导出和符号化崩溃日志的 Xcode Archives",
    "impact": "仅供查看，不会加入清理；请在确认不再需要分发和符号文件后，通过 Xcode Organizer 管理。"
  },
  "special.additional-user-caches": {
    "name": "其他用户缓存",
    "description": "未单独列出的其他应用缓存",
    "impact": "默认不选择，并会跳过正在使用或无法安全检查的缓存；应用之后可能重新生成这些内容。"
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
  "dev.node-gyp-cache": {
    "name": "node-gyp 构建缓存",
    "description": "Node.js 原生模块编译所需的头文件与临时构建缓存",
    "impact": "不会删除项目源码；后续编译原生模块时可能重新下载头文件。"
  },
  "dev.pnpm-cache": {
    "name": "pnpm 存储缓存",
    "description": "pnpm 的本地内容寻址存储",
    "impact": "现有项目文件不删除，后续安装依赖时可能重新下载。"
  },
  "dev.yarn-cache": {
    "name": "Yarn 下载缓存",
    "description": "Yarn 已下载的软件包缓存",
    "impact": "不会删除项目依赖，后续安装时可能重新下载。"
  },
  "dev.pip-cache": {
    "name": "pip 下载缓存",
    "description": "Python pip 已下载的安装包与轮子缓存",
    "impact": "不会删除虚拟环境，后续安装时可能重新下载。"
  },
  "dev.python-cache": {
    "name": "Python 工具缓存",
    "description": "Python 开发工具保存的依赖下载与代码分析缓存",
    "impact": "不会删除虚拟环境或解释器；后续操作可能重新下载依赖。"
  },
  "dev.pyinstaller-cache": {
    "name": "PyInstaller 二进制缓存",
    "description": "PyInstaller 为后续构建保存的已处理二进制副本",
    "impact": "不会删除项目、spec 文件或构建产物；后续构建可能需要重新处理二进制文件。"
  },
  "dev.python-tooling-cache": {
    "name": "Python 工具链缓存",
    "description": "Poetry 与 pyenv-win 保存的包和安装缓存",
    "impact": "不会删除虚拟环境或已安装解释器；后续操作可能重新下载依赖。"
  },
  "dev.uv-cache": {
    "name": "uv 缓存",
    "description": "uv 保存的依赖下载与构建缓存",
    "impact": "不会删除项目、虚拟环境或托管的 Python；后续操作可能重新下载或构建依赖。"
  },
  "dev.dart-analysis-cache": {
    "name": "Dart 分析缓存",
    "description": "Dart 与 Flutter 工具生成的代码分析缓存",
    "impact": "不会删除项目或 SDK；编辑器和分析工具可能需要重新建立索引。"
  },
  "dev.node-tooling-cache": {
    "name": "Node.js 工具链缓存",
    "description": "Corepack、nvm、Bun、node-gyp 与 Electron 下载的工具链缓存",
    "impact": "不会删除项目依赖；后续构建可能重新下载运行时或原生编译资源。"
  },
  "dev.cargo-cache": {
    "name": "Cargo 与 Rustup 缓存",
    "description": "Cargo 注册表、Git 依赖及 Rustup 下载缓存",
    "impact": "不会删除项目源代码或已安装工具链；后续构建可能重新下载依赖。"
  },
  "dev.cargo-extracted-sources": {
    "name": "Cargo 解压源码缓存",
    "description": "Cargo 为本地构建解压的依赖源码副本",
    "impact": "不会删除项目或已下载的依赖压缩包；后续构建可能重新解压或下载源码。"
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
  "dev.homebrew-cache": {
    "name": "Homebrew 下载缓存",
    "description": "Homebrew 下载的软件包与源码归档",
    "impact": "不会卸载软件包；后续安装时可能重新下载。"
  },
  "dev.cocoapods-cache": {
    "name": "CocoaPods 下载缓存",
    "description": "CocoaPods 保存的依赖下载缓存",
    "impact": "不会删除项目 Pods 目录或依赖声明；后续安装时可能重新下载。"
  },
  "dev.swiftpm-cache": {
    "name": "Swift Package Manager 缓存",
    "description": "Swift 包管理器保存的下载与解析缓存",
    "impact": "不会删除项目源码；后续构建可能重新解析和下载依赖。"
  },
  "dev.vscode-cache": {
    "name": "VS Code 缓存",
    "description": "VS Code 的临时显示与编译代码数据、已下载扩展包和崩溃报告",
    "impact": "不会删除源码、设置、已安装扩展、工作区状态、账户或备份；关闭 VS Code 后清理，部分内容之后会重建或重新下载。"
  },
  "dev.editor-cache": {
    "name": "代码编辑器缓存",
    "description": "代码编辑器的临时搜索、显示和日志数据",
    "impact": "不会删除扩展、设置、工作区或登录状态；关闭编辑器后清理，下次启动会重建。"
  },
  "dev.qoder-rendering-cache": {
    "name": "Qoder 渲染缓存",
    "description": "Qoder 各版本生成的代码、扩展包、网页、GPU、着色器和诊断缓存",
    "impact": "不会删除项目、设置、扩展、备份、工作区或登录状态；关闭两个 Qoder 版本后清理。"
  },
  "browser.zen-cache": {
    "name": "Zen 缓存",
    "description": "Zen 生成的网页和启动缓存",
    "impact": "需要时会重新生成；保留浏览记录、登录资料和设置。"
  },
  "browser.helium-cache": {
    "name": "Helium 缓存",
    "description": "Helium 生成的网页、脚本和图形缓存",
    "impact": "需要时会重新生成；保留浏览记录、登录资料和设置。"
  },
  "dev.puppeteer-cache": {
    "name": "Puppeteer 浏览器下载缓存",
    "description": "Puppeteer 下载的 Chrome 和 Firefox 运行时",
    "impact": "清理后需重新下载兼容的浏览器才能运行自动化，离线时无法恢复。"
  },
  "dev.electron-builder-cache": {
    "name": "electron-builder 缓存",
    "description": "electron-builder 下载的构建工具",
    "impact": "后续构建可能需要重新下载工具，离线构建可能失败。"
  },
  "dev.browser-automation-cache": {
    "name": "浏览器自动化运行时缓存",
    "description": "Playwright、Cypress 与 Selenium 下载的浏览器运行时",
    "impact": "清理后相关测试工具需要重新下载浏览器，离线环境下可能暂时不可用。"
  },
  "dev.visual-studio-cache": {
    "name": "Visual Studio 缓存",
    "description": "Visual Studio 的临时搜索、显示和日志数据",
    "impact": "不会删除解决方案或扩展；关闭 Visual Studio 后清理，下次启动会重建索引。"
  },
  "dev.jetbrains-cache": {
    "name": "JetBrains IDE 缓存",
    "description": "JetBrains IDE 与 Android Studio 的临时搜索、显示和日志数据",
    "impact": "不会删除项目或设置；关闭相关 IDE 后清理，下次启动会重新索引。"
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
  "dev.package-manager-cache": {
    "name": "其他包管理器缓存",
    "description": "Composer、Deno 与 vcpkg 保存的下载和二进制包缓存",
    "impact": "不会删除项目源代码；后续安装或构建可能重新下载依赖。"
  },
  "dev.nuget-cache": {
    "name": "NuGet 包与请求缓存",
    "description": "NuGet 保存的全局包与 HTTP 请求缓存",
    "impact": "不会删除项目源代码，后续还原依赖时可能重新下载。"
  },
  "dev.qclaw-compile-cache": {
    "name": "QClaw 编译缓存",
    "description": "QClaw 的 Node.js 运行时生成的模块编译缓存",
    "impact": "不会删除工作区、记忆、插件或设置；请先关闭 QClaw，清理后首次启动可能稍慢。"
  },
  "dev.maven-cache": {
    "name": "Maven 本地仓库",
    "description": "Maven 下载或本地安装到本地仓库的构件",
    "impact": "不会删除项目和 Maven 设置；仅存在于本地的构件需要重新构建或安装。"
  },
  "dev.gradle-cache": {
    "name": "Gradle 构建缓存",
    "description": "Gradle 下载的依赖、Wrapper 发行包、构建缓存和临时文件",
    "impact": "不会删除项目、Gradle 设置或已安装的 JDK；关闭 Gradle 和 Java 后清理，后续构建可能重新下载或生成相关数据。"
  },
  "dev.user-tool-cache": {
    "name": "用户级开发工具缓存",
    "description": "Bun、Corepack、node-gyp、pyenv、代码检查器与浏览器自动化缓存",
    "impact": "不会删除项目、虚拟环境或配置；后续使用时可能重新下载或生成。"
  },
  "dev.build-accelerator-cache": {
    "name": "构建加速与基础设施缓存",
    "description": "sccache 与 Terraform 插件下载缓存",
    "impact": "不会删除项目或 Terraform 状态；后续构建和初始化可能重新下载或生成。"
  },
  "dev.sccache-cache": {
    "name": "sccache 编译缓存",
    "description": "sccache 为 Rust、C/C++ 等编译任务保存的可重建编译产物",
    "impact": "不会删除源代码或工具配置；后续构建可能重新编译。"
  },
  "dev.jvm-tooling-cache": {
    "name": "JVM 工具链缓存",
    "description": "SBT 与 Ivy 下载的 JVM、启动组件和依赖缓存",
    "impact": "不会删除项目源代码；后续构建可能重新下载依赖或启动组件。"
  },
  "ai.huggingface-xet-cache": {
    "name": "Hugging Face 下载缓存",
    "description": "用于加快 Hugging Face 下载和上传的临时文件",
    "impact": "不会删除模型、数据集或未完成的上传任务，之后传输时可能重新下载这些文件。"
  },
  "ai.claude-code-cache": {
    "name": "Claude Code 更新说明缓存",
    "description": "Claude Code 下载的更新说明缓存",
    "impact": "不会删除对话、提示词历史、插件、下载内容或设置；更新说明可重新下载。"
  },
  "special.ai-model-hugging-face": {
    "name": "Hugging Face 本地模型",
    "description": "Hugging Face Hub 下载到本机的模型权重与快照",
    "impact": "只会移除你明确勾选的模型；相关应用下次使用时需要重新下载。"
  },
  "special.ai-model-whisper": {
    "name": "Whisper 语音识别模型",
    "description": "OpenAI Whisper 下载到本机的语音识别模型权重",
    "impact": "只会移除你明确勾选的模型；再次转写时需要重新下载。"
  },
  "special.ai-model-pytorch": {
    "name": "PyTorch Hub 模型",
    "description": "PyTorch Hub 下载的模型检查点与权重文件",
    "impact": "只会移除你明确勾选的检查点；相关程序下次运行时可能重新下载。"
  },
  "special.ai-cache-pytorch-hub-repositories": {
    "name": "PyTorch Hub 模型仓库缓存",
    "description": "PyTorch Hub 为加载预训练模型而下载的模型定义代码仓库",
    "impact": "只会移除你明确勾选的仓库缓存，不会清理检查点；再次加载相关模型时需要重新下载。"
  },
  "special.ai-model-modelscope": {
    "name": "ModelScope 本地模型",
    "description": "魔搭社区 SDK、FunASR、Qwen 与相关框架下载的模型仓库",
    "impact": "只会移除你明确勾选的模型，不会清理数据集或训练结果；再次使用时需要重新下载。"
  },
  "special.ai-model-keras": {
    "name": "Keras 预训练模型",
    "description": "Keras Applications 自动下载的预训练权重",
    "impact": "只会移除你明确勾选的权重，不会清理 Keras 数据集；再次使用时需要重新下载。"
  },
  "special.ai-model-openai-clip": {
    "name": "OpenAI CLIP 视觉模型",
    "description": "OpenAI CLIP 自动下载的图文理解模型权重",
    "impact": "只会移除你明确勾选的模型；再次使用 CLIP 时需要重新下载。"
  },
  "special.ai-model-tensorflow-hub": {
    "name": "TensorFlow Hub 模型",
    "description": "TensorFlow Hub 下载并解压到本机的模型模块",
    "impact": "只会移除你明确勾选的模块；相关程序下次运行时需要重新下载并解压。"
  },
  "special.ai-model-lm-studio": {
    "name": "LM Studio 本地模型",
    "description": "LM Studio 模型目录中的大语言模型和量化权重",
    "impact": "请先关闭 LM Studio；只会移除你明确勾选的模型，之后需要重新下载。"
  },
  "special.ai-model-ollama": {
    "name": "Ollama 本地模型库",
    "description": "已下载 Ollama 模型包含的文件",
    "impact": "Ollama 的多个模型会共用文件，因此所选模型库需要整体清理。请先关闭 Ollama，之后需要重新下载模型。"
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
  "special.ai-model-comfyui": {
    "name": "ComfyUI 本地模型",
    "description": "ComfyUI 各安装实例、共享模型库和自定义路径中的模型权重与完整模型包。",
    "impact": "仅永久删除勾选的模型；可能影响运行中的任务及使用共享模型的其他应用。因占用或权限不足而删除失败的文件会跳过。请备份自行训练的权重；保留输入、输出和工作流。"
  },
  "special.ai-model-jan": {
    "name": "Jan 本地模型",
    "description": "Jan 数据目录中由应用管理的本地模型",
    "impact": "请先关闭 Jan；只会移除你明确勾选的模型，不会清理对话、助手、设置或日志。"
  },
  "project.rust-build-artifacts": {
    "name": "Rust 构建产物",
    "description": "Cargo 项目中的 target 与跨平台编译缓存",
    "impact": "源代码和 Cargo 配置会保留；下次构建需要重新编译。"
  },
  "project.node-build-artifacts": {
    "name": "Node.js 构建产物",
    "description": "Node.js 项目的依赖目录与框架构建缓存",
    "impact": "源代码和锁文件会保留；依赖与缓存需要重新安装或生成。"
  },
  "project.react-native-build-artifacts": {
    "name": "React Native 构建产物",
    "description": "React Native 项目的 Android、iOS、Expo 与 Metro 缓存",
    "impact": "项目源代码会保留；后续移动端构建会重新生成缓存。"
  },
  "project.python-build-artifacts": {
    "name": "Python 构建产物",
    "description": "Python 项目的测试、类型检查与字节码缓存",
    "impact": "源码与虚拟环境不会被删除；工具会按需重新生成缓存。"
  },
  "project.maven-build-artifacts": {
    "name": "Maven 构建产物",
    "description": "Maven 项目 target 目录中的编译输出",
    "impact": "源码与 pom.xml 会保留；下次构建需要重新编译。"
  },
  "project.gradle-build-artifacts": {
    "name": "Gradle 构建产物",
    "description": "Gradle 项目的 build 输出与项目级缓存",
    "impact": "源码与构建脚本会保留；下次构建会重新生成内容。"
  },
  "project.sbt-build-artifacts": {
    "name": "SBT 构建产物",
    "description": "SBT 项目的 target 编译输出",
    "impact": "Scala 源码和构建定义会保留；下次构建需要重新编译。"
  },
  "project.dotnet-build-artifacts": {
    "name": ".NET 构建产物",
    "description": ".NET 项目的 bin 与 obj 编译目录",
    "impact": "项目文件和源代码会保留；下次构建需要重新编译。"
  },
  "project.swift-build-artifacts": {
    "name": "Swift 构建产物",
    "description": "Swift Package Manager 生成的 .build 目录",
    "impact": "Package.swift 和源码会保留；依赖与目标需要重新构建。"
  },
  "project.flutter-build-artifacts": {
    "name": "Flutter 构建产物",
    "description": "Flutter 与 Dart 项目的构建输出和工具缓存",
    "impact": "项目源码会保留；Flutter 工具会重新生成相关目录。"
  },
  "project.cmake-build-artifacts": {
    "name": "CMake 构建产物",
    "description": "CMake 项目常见的独立构建目录",
    "impact": "CMakeLists.txt 和源码会保留；需要重新配置并构建。"
  },
  "project.zig-build-artifacts": {
    "name": "Zig 构建产物",
    "description": "Zig 项目的本地编译缓存",
    "impact": "build.zig 和源码会保留；下次构建会重新编译。"
  },
  "project.godot-build-artifacts": {
    "name": "Godot 构建产物",
    "description": "Godot 项目生成的导入与编辑器缓存",
    "impact": "项目资源与配置会保留；重新打开项目时会再次导入。"
  },
  "project.elixir-build-artifacts": {
    "name": "Elixir 构建产物",
    "description": "Mix 编译输出与语言服务缓存",
    "impact": "Elixir 源码和 mix.exs 会保留；工具会重新生成缓存。"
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
  "project.cocoapods-build-artifacts": {
    "name": "CocoaPods 项目依赖",
    "description": "由 Podfile 安装到项目中的 Pods 目录",
    "impact": "源码、Podfile 与锁文件会保留；需要再次执行依赖安装。"
  },
  "project.haskell-build-artifacts": {
    "name": "Haskell 构建产物",
    "description": "Stack 与 Cabal 项目的本地构建目录",
    "impact": "Haskell 源码和项目配置会保留；下次构建需要重新编译。"
  },
  "project.composer-build-artifacts": {
    "name": "Composer 项目依赖",
    "description": "PHP Composer 项目安装的 vendor 依赖目录",
    "impact": "源码、composer.json 与锁文件会保留；依赖需要重新安装。"
  },
  "project.jupyter-build-artifacts": {
    "name": "Jupyter 笔记本检查点",
    "description": "Jupyter 在笔记本旁自动生成的检查点目录",
    "impact": "笔记本会保留；继续编辑时 Jupyter 会重新生成检查点。"
  },
  "project.pixi-build-artifacts": {
    "name": "Pixi 项目环境",
    "description": "根据 Pixi 项目清单生成的本地环境目录",
    "impact": "源码、pixi.toml 与锁文件会保留；环境需要重新恢复。"
  },
  "special.docker-build-cache": {
    "name": "Docker 构建缓存",
    "description": "Docker 标记为未使用且未被镜像共享的构建缓存",
    "impact": "不会删除镜像、容器、网络或卷；后续构建可能重新下载或生成缓存。"
  },
  "special.conda-cache": {
    "name": "Conda 下载缓存",
    "description": "Conda 检测到的已下载软件包和临时数据",
    "impact": "不会删除环境或已安装的软件包，之后可能重新下载这些文件。"
  },
  "special.codex-archived-sessions": {
    "name": "较早的 Codex 归档会话",
    "description": "超过 30 天未修改的 Codex 已归档对话记录",
    "impact": "只会永久移除明确选择的归档会话；清理后无法再次打开或恢复。"
  },
  "special.rust-toolchains": {
    "name": "附加 Rust 工具链",
    "description": "未被默认、当前活动、目录覆盖或已发现项目配置使用的 Rust 版本",
    "impact": "只会通过 rustup 卸载明确选择的版本；仍需要这些版本的项目之后必须重新下载。"
  },
  "special.dropbox-cache": {
    "name": "Dropbox 临时缓存",
    "description": "根据 Dropbox 账户位置发现的上传、下载和恢复临时文件",
    "impact": "需要完全退出 Dropbox；同步文件和账户设置会保留，临时文件之后可能重新生成。"
  },
  "special.qqlive-offline-videos": {
    "name": "腾讯视频离线视频",
    "description": "腾讯视频已下载的离线视频及对应下载记录",
    "impact": "将永久删除所有已完成的离线视频；之后需要重新下载。不会删除账号或观看历史。"
  },
  "special.youku-offline-videos": {
    "name": "优酷离线视频",
    "description": "优酷已下载的离线视频及对应下载任务",
    "impact": "将永久删除所有已完成的离线视频；之后需要重新下载。不会删除账号或观看历史。"
  },
  "special.iqiyi-offline-videos": {
    "name": "爱奇艺离线视频",
    "description": "爱奇艺已下载的离线视频及对应下载记录",
    "impact": "将永久删除所有已完成的离线视频；之后需要重新下载。不会删除账号或观看历史。"
  },
  "special.qqlive-playback-cache": {
    "name": "腾讯视频播放缓存",
    "description": "播放时生成的临时 HLS 片段，不含离线下载列表中的视频",
    "impact": "清理后可能需要重新缓冲视频；不会删除登录信息或已记录的离线下载。默认不勾选。"
  },
  "special.youku-playback-cache": {
    "name": "优酷播放缓存",
    "description": "优酷缓存目录中的临时播放数据",
    "impact": "清理后可能需要重新缓冲视频；不会删除登录信息或离线下载。默认不勾选。"
  },
  "special.iqiyi-playback-cache": {
    "name": "爱奇艺播放缓存",
    "description": "临时播放数据和广告缓存，不含离线下载目录",
    "impact": "清理后可能需要重新缓冲视频；不会删除登录信息或离线下载。默认不勾选。"
  },
  "special.windows-recycle-bin": {
    "name": "回收站",
    "description": "当前账户在 Windows 回收站中的所有项目",
    "impact": "清空后这些文件和文件夹将无法从回收站恢复；此项不会默认勾选。"
  },
  "special.windows-system-temp": {
    "name": "系统临时文件",
    "description": "清理 SystemTemp 中超过 7 天的文件。",
    "impact": "保留近期文件，跳过无法删除的文件，可能需要管理员权限。"
  },
  "special.windows-system-logs": {
    "name": "Windows 日志文件",
    "description": "Windows 目录下 Panther、Logs 和 System32\\LogFiles 中超过 3 天的安装、升级和诊断日志",
    "impact": "只处理固定系统日志目录和日志类型；占用中或当前账户无权访问的文件会被跳过。 Windows 实时跟踪备份 WMI\\RtBackup 会保留。"
  },
  "special.windows-internet-cache": {
    "name": "Internet 临时文件",
    "description": "Windows 可清理的临时网络数据",
    "impact": "不会删除密码和浏览历史，部分页面之后需要重新加载。"
  },
  "special.windows-delivery-optimization": {
    "name": "传递优化文件",
    "description": "Windows 不再需要的更新传递缓存",
    "impact": "不会删除已安装的更新，之后可能重新下载部分更新数据。"
  },
  "special.windows-defender-cache": {
    "name": "Microsoft Defender 缓存",
    "description": "Windows 可清理的 Defender 临时数据",
    "impact": "不会删除保护设置、隔离内容和当前安全定义。"
  },
  "special.windows-update-cleanup": {
    "name": "Windows 更新清理",
    "description": "Windows 可清理的旧版更新文件",
    "impact": "已安装的更新会保留；清理旧文件后，部分更新可能无法回退。"
  },
  "special.windows-previous-installations": {
    "name": "以前的 Windows 安装",
    "description": "升级到新版 Windows 后保留在 Windows.old 中的旧系统数据",
    "impact": "清理后将永久删除以前的系统安装，无法再回退到旧版 Windows。"
  },
  "special.macos-universal-binaries": {
    "name": "通用二进制文件",
    "description": "兼容应用中额外包含的 Intel 或 Apple 芯片代码",
    "impact": "会保留当前 Mac 需要的代码，并在清理前后检查应用。正在运行或无法安全修改的应用会被跳过。重新安装或更新应用可恢复对两种处理器的支持。"
  },
  "app.apple-mail-cache": {
    "name": "Apple 邮件缓存",
    "description": "邮件应用生成的临时缓存",
    "impact": "邮件、附件和账户设置会保留；关闭邮件后清理。"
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
  "app.chrome-cache": {
    "name": "Chrome 渲染缓存",
    "description": "Chrome 生成的网页和图形渲染缓存",
    "impact": "书签、密码和浏览记录会保留；关闭 Chrome 后清理。"
  },
  "app.dingtalk-diagnostic-cache": {
    "name": "钉钉日志与图片缓存",
    "description": "钉钉的诊断日志和临时图片缓存",
    "impact": "聊天、下载文件和账号数据会保留；关闭钉钉后清理。"
  },
  "app.docker-build-cache": {
    "name": "Docker 构建缓存",
    "description": "BuildKit 保存的中间构建层缓存",
    "impact": "运行中的容器和镜像会保留；后续构建可能重新执行。"
  },
  "app.electron-productivity-cache": {
    "name": "Electron 应用渲染缓存",
    "description": "Notion、Obsidian、Insomnia 和 GitHub Desktop 的渲染缓存与日志",
    "impact": "文档、工作区、登录数据和设置会保留；关闭相关应用后清理。"
  },
  "app.firefox-cache": {
    "name": "Firefox 网络缓存",
    "description": "Firefox 生成的网页和启动缓存",
    "impact": "书签、密码和浏览记录会保留；关闭 Firefox 后清理。"
  },
  "app.gimp-cache": {
    "name": "GIMP 预览缓存",
    "description": "GIMP 生成的画笔、调色板和图案预览",
    "impact": "图片和工具设置会保留；关闭 GIMP 后清理。"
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
  "app.maven-cache": {
    "name": "Maven 旧依赖缓存",
    "description": "Maven 本地仓库中长期未使用的依赖",
    "impact": "项目和设置会保留；后续构建可能重新下载依赖。"
  },
  "app.minecraft-cache": {
    "name": "Minecraft 旧日志",
    "description": "Minecraft 的旧日志和崩溃报告",
    "impact": "游戏版本和模组会保留；关闭 Minecraft 后清理。"
  },
  "app.npm-cache": {
    "name": "npm 下载缓存",
    "description": "npm 下载的软件包归档缓存",
    "impact": "项目和 node_modules 会保留；后续安装可能重新下载。"
  },
  "app.obs-diagnostic-cache": {
    "name": "OBS 旧诊断文件",
    "description": "超过 14 天的 OBS 日志和性能分析数据",
    "impact": "录制、场景和设置会保留；关闭 OBS 后清理。"
  },
  "app.outlook-cache": {
    "name": "Outlook 缓存",
    "description": "Outlook 生成的临时缓存",
    "impact": "邮件、附件和账户数据会保留；关闭 Outlook 后清理。"
  },
  "app.pip-cache": {
    "name": "pip 下载缓存",
    "description": "pip 下载的 wheel 和源码包缓存",
    "impact": "已安装的软件包和虚拟环境会保留；后续安装可能重新下载。"
  },
  "app.spotify-cache": {
    "name": "Spotify 播放缓存",
    "description": "Spotify 生成的流媒体播放缓存",
    "impact": "播放列表、下载歌曲和账号数据会保留；关闭 Spotify 后清理。"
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
  "app.thunderbird-cache": {
    "name": "Thunderbird 缓存",
    "description": "Thunderbird 生成的临时缓存",
    "impact": "邮件、配置文件和登录数据会保留；关闭 Thunderbird 后清理。"
  },
  "app.vscode-cache": {
    "name": "VS Code 渲染缓存",
    "description": "VS Code 的渲染、图形和扩展包缓存",
    "impact": "设置、扩展和工作区会保留；关闭 VS Code 后清理。"
  },
  "app.whatsapp-cache": {
    "name": "WhatsApp 缓存",
    "description": "WhatsApp 生成的临时缓存",
    "impact": "消息、附件和账号数据会保留；关闭 WhatsApp 后清理。"
  },
  "app.wine-prefix-cache": {
    "name": "Wine 临时文件",
    "description": "Wine 前缀中的 Windows 临时文件",
    "impact": "已安装的应用和配置会保留；正在使用的文件会跳过。"
  },
  "app.yarn-cache": {
    "name": "Yarn 下载缓存",
    "description": "Yarn 下载的软件包缓存",
    "impact": "项目和 node_modules 会保留；后续安装可能重新下载。"
  },
  "app.zoom-diagnostic-cache": {
    "name": "Zoom 旧日志",
    "description": "超过 14 天的 Zoom 诊断日志",
    "impact": "录制、聊天文件和下载内容会保留；关闭 Zoom 后清理。"
  },
  "browser.duckduckgo-cache": {
    "name": "DuckDuckGo 渲染缓存",
    "description": "DuckDuckGo 浏览器的网页和图形渲染缓存",
    "impact": "书签、历史记录、密码和登录数据会保留；关闭浏览器后清理。"
  },
  "browser.gecko-family-cache": {
    "name": "Gecko 应用缓存",
    "description": "Floorp、LibreWolf、Waterfox 和 Thunderbird 的网络与启动缓存",
    "impact": "书签、邮件和配置文件会保留；关闭相关应用后清理。"
  },
  "dev.bun-cache": {
    "name": "Bun 软件包缓存",
    "description": "Bun 下载的软件包缓存",
    "impact": "项目和 Bun 设置会保留；后续安装可能重新下载软件包。"
  },
  "dev.ccache-cache": {
    "name": "ccache 编译缓存",
    "description": "ccache 保存的可重建编译结果",
    "impact": "源代码和 ccache 设置会保留；后续构建可能重新编译。"
  },
  "dev.composer-cache": {
    "name": "Composer 缓存",
    "description": "Composer 下载的软件包和仓库元数据",
    "impact": "项目、凭据和配置会保留；后续使用可能重新下载。"
  },
  "dev.copilot-cli-cache": {
    "name": "GitHub Copilot CLI 缓存",
    "description": "Copilot CLI 的扩展市场和更新缓存",
    "impact": "设置和会话历史会保留；关闭 Copilot CLI 后清理。"
  },
  "dev.deno-cache": {
    "name": "Deno 依赖缓存",
    "description": "Deno 下载的依赖和编译缓存",
    "impact": "项目和设置会保留；后续运行可能重新下载或编译。"
  },
  "dev.hex-cache": {
    "name": "Hex 软件包缓存",
    "description": "Hex 下载的软件包缓存",
    "impact": "凭据和配置会保留；关闭 Mix 任务后清理。"
  },
  "dev.mise-cache": {
    "name": "mise 缓存",
    "description": "mise 生成的临时元数据缓存",
    "impact": "已安装的工具和设置会保留；关闭 mise 后清理。"
  },
  "dev.rubygems-cache": {
    "name": "RubyGems 下载缓存",
    "description": "RubyGems 下载的 .gem 安装包",
    "impact": "已安装的 gem 会保留；关闭 Ruby 工具后清理。"
  },
  "dev.xcode-simulator-cache": {
    "name": "Xcode 模拟器缓存",
    "description": "CoreSimulator 生成的缓存和临时文件",
    "impact": "模拟器设备、运行时和应用数据会保留；关闭 Xcode 与模拟器后清理。"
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
  "project.dune-build-artifacts": {
    "name": "Dune 构建产物",
    "description": "项目中的 _build 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.leiningen-build-artifacts": {
    "name": "Leiningen 构建产物",
    "description": "项目中的 target 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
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
  "project.pants-workdir": {
    "name": "Pants 工作目录",
    "description": "项目中的 .pants.d 构建工作目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "project.rails-cache": {
    "name": "Rails 缓存",
    "description": "项目中的 tmp/cache 临时缓存",
    "impact": "源代码会保留；Rails 会按需重新生成缓存。"
  },
  "project.rebar-build-artifacts": {
    "name": "Rebar3 构建产物",
    "description": "项目中的 _build 构建目录",
    "impact": "源代码会保留；下次构建需要重新生成。"
  },
  "system.dns-cache": {
    "name": "DNS 查询缓存",
    "description": "名称解析服务保存的临时查询缓存",
    "impact": "网络配置会保留；后续查询会重新获取结果。"
  },
  "system.font-cache": {
    "name": "字体缓存",
    "description": "Fontconfig 和字形渲染缓存",
    "impact": "已安装的字体会保留；首次使用时可能重新生成缓存。"
  },
  "system.gtk-icon-cache": {
    "name": "GTK 图标缓存",
    "description": "GTK 生成的图标预览缓存",
    "impact": "已安装的图标主题会保留；需要时会重新生成。"
  }
};

Object.assign(CLEANUP_RULE_TEXT, EXTRA_RULE_TEXT);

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
