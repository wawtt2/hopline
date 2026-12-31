/**
 * Settings-core strings (General leftovers, providers, About, Account, Hub,
 * Debug, Keybindings, notifications, Import, diagnostics export, and shared
 * settings widgets). Components translate with
 * `createExtTranslate(en, zhCN)(locale)` from `./shared`.
 */

export const en: Record<string, string> = {
	// General (settings-view.tsx, remaining rows)
	"settingsCore.telemetry": "Telemetry",
	"settingsCore.telemetryDescription":
		"Enable error and usage reports to help improve Hopline.",
	"settingsCore.telemetryFailed":
		"Failed to update telemetry setting: {error}",
	"settingsCore.newUserExperience": "New user experience",
	"settingsCore.newUserExperienceDescription":
		"Replay the first-run experience new users see when they open Hopline for the first time.",
	"settingsCore.replay": "Replay",
	"settingsCore.accentViolet": "Violet",
	"settingsCore.accentGraphite": "Graphite",
	"settingsCore.accentCyan": "Cyan",
	"settingsCore.accentPink": "Pink",
	"settingsCore.accentEspresso": "Espresso",
	"settingsCore.accentEmber": "Ember",

	// Providers / misc (settings-view.tsx)
	"settingsCore.saveProviderSettingsFailed":
		"Failed to save provider settings for {id}: {message}",
	"settingsCore.signInToProviderFailed": "Failed to sign in to {id}: {message}",
	"settingsCore.addProviderTitle": "Add Provider",
	"settingsCore.addProviderDescription":
		"Add an OpenAI-compatible provider and choose its available models.",
	"settingsCore.loadingProviders": "Loading providers...",
	"settingsCore.loadProvidersFailed": "Failed to load providers: {error}",

	// About
	"settingsCore.thirdPartyNotices": "Third-party notices",
	"settingsCore.thirdPartyNoticesDescription":
		"Licenses for the open source software included in Hopline.",
	"settingsCore.viewNotices": "View notices",
	"settingsCore.updateDownloaded":
		"Version {version} is downloaded and will be used the next time Hopline starts.",
	"settingsCore.downloadingUpdate": "Downloading version {version}…",
	"settingsCore.updateCheckFailed": "The last check failed: {error}",
	"settingsCore.upToDate": "You're up to date.",
	"settingsCore.updatesDesktopOnly":
		"Update checks are only available in the desktop app.",
	"settingsCore.restartToUpdate": "Restart to update",
	"settingsCore.checkForUpdates": "Check for updates",
	"settingsCore.loadingReleaseNotes": "Loading release notes…",
	"settingsCore.openReleaseOnGitHub": "Open this release on GitHub",
	"settingsCore.installed": "Installed",
	"settingsCore.highlights": "Highlights",
	"settingsCore.highlightsDescription":
		"A short tour of the biggest recent additions.",
	"settingsCore.showWhatsNew": "Show what's new",
	"settingsCore.reportIssue": "Report an issue",
	"settingsCore.reportIssueDescription":
		"Found a bug or have a request? Open an issue on GitHub.",
	"settingsCore.openGitHubIssues": "Open GitHub issues",
	"settingsCore.releaseNotes": "Release notes",
	"settingsCore.fullChangelog": "Full changelog",
	"settingsCore.changelogUnavailable":
		"Release notes aren't available in this build. The full changelog is on GitHub.",
	"settingsCore.whatsNewEyebrow": "What's new in Hopline",
	"settingsCore.seeAllChanges": "See all changes",
	"settingsCore.openConnectors": "Open Connectors",
	"settingsCore.getStarted": "Get Started",
	"settingsCore.example": "Example",
	"settingsCore.connectorsSpotlightDescription":
		"Gmail, Slack, Calendar, Linear, Notion, and hundreds more, in one click. Hopline pulls context from them and acts on your behalf.",

	// Account
	"settingsCore.accountTitle": "Hopline Account",
	"settingsCore.staleSidecar":
		"The desktop sidecar is running an older build that does not support account commands. Restart the sidecar or reload the app, then try again.",
	"settingsCore.retry": "Retry",
	"settingsCore.signInTitle": "Sign in to Hopline",
	"settingsCore.signInDescription":
		"Connect your Hopline account to review credits, usage, billing, and organization details.",
	"settingsCore.signingIn": "Signing in",
	"settingsCore.signIn": "Sign in",
	"settingsCore.cancel": "Cancel",
	"settingsCore.createAccount": "Create account",
	"settingsCore.confirmCodeInBrowser": "Confirm this code in your browser:",
	"settingsCore.signOut": "Sign Out",
	"settingsCore.signingOut": "Signing Out",
	"settingsCore.headerDescription":
		"The latest models from Anthropic, OpenAI, Google, and more with one account. Pay as you go, or subscribe with ClinePass.",
	"settingsCore.tabOverview": "Overview",
	"settingsCore.tabUsage": "Usage",
	"settingsCore.tabBilling": "Billing",
	"settingsCore.memberSince": "Member since {date}",
	"settingsCore.privacySettings": "Privacy settings",
	"settingsCore.openDashboard": "Open dashboard",
	"settingsCore.hoplinePassOrgNote":
		"Organization accounts can't use ClinePass. Switch to your personal account below to use it.",
	"settingsCore.hoplinePassNote":
		"Choose the ClinePass provider to use these. Other models use your credits.",
	"settingsCore.includedModels": "Included models",
	"settingsCore.manage": "Manage",
	"settingsCore.balanceTitleOrg": "{name} Balance",
	"settingsCore.creditsBalance": "Credits Balance",
	"settingsCore.credit": "Credit",
	"settingsCore.personalAccountCredits":
		"Personal account: {amount} credits",
	"settingsCore.organizations": "Organizations",
	"settingsCore.create": "Create",
	"settingsCore.personal": "Personal",
	"settingsCore.personalAccount": "Personal account",
	"settingsCore.active": "Active",
	"settingsCore.switch": "Switch",
	"settingsCore.usageDescriptionOrg":
		"Recent API usage and token consumption for {name}.",
	"settingsCore.usageDescription":
		"Recent API usage and token consumption across all providers.",
	"settingsCore.modelColumn": "Model",
	"settingsCore.tokensColumn": "Tokens",
	"settingsCore.creditsColumn": "Credits",
	"settingsCore.timeColumn": "Time",
	"settingsCore.noUsageTransactions": "No usage transactions yet.",
	"settingsCore.seeMore": "See More",
	"settingsCore.billingDescription": "Payment history and credit purchases.",
	"settingsCore.noPaymentTransactions": "No payment transactions yet.",
	"settingsCore.dateColumn": "Date",
	"settingsCore.amountColumn": "Amount",
	"settingsCore.comingSoon": "{section} settings coming soon.",


	// Hub panel
	"settingsCore.hubDescription":
		"Restart the local hub to stop active sessions and reconnect clients.",
	"settingsCore.hubRestarting": "Restarting…",
	"settingsCore.hubRestart": "Restart Hub",
	"settingsCore.hubLoading": "Loading hub…",
	"settingsCore.connectedClients": "Connected clients",
	"settingsCore.connectedAt": "Connected {date}",
	"settingsCore.noConnectedClients": "No connected clients.",
	"settingsCore.recentEvents": "Recent events",
	"settingsCore.noRecentEvents":
		"No recent events. Activity is recorded while the desktop app is running.",
	"settingsCore.hubConfirmTitle": "Restart Hopline Hub?",
	"settingsCore.hubConfirmDescription":
		"This stops the local hub and its active sessions, then starts a fresh hub. Connected desktop, CLI, and VS Code clients will disconnect and reconnect.",
	"settingsCore.hubCancel": "Cancel",

	// Debug
	"settingsCore.debugTitle": "Debug",
	"settingsCore.debugDescription": "Tools for troubleshooting Hopline.",
	"settingsCore.diagnostics": "Diagnostics",
	"settingsCore.diagnosticsDescription":
		"Export app info, recent logs, and the metadata of sessions you choose as a file you can attach when reporting a problem.",
	"settingsCore.debugExport": "Export…",

	// Keybindings
	"settingsCore.keybinding.newSession.label": "New session",
	"settingsCore.keybinding.newSession.description": "Start a new session.",
	"settingsCore.keybinding.commandBar.label": "Search sessions",
	"settingsCore.keybinding.commandBar.description":
		"Open the session search bar.",
	"settingsCore.keybinding.openSettings.label": "Open settings",
	"settingsCore.keybinding.openSettings.description":
		"Open the Settings view.",
	"settingsCore.keybinding.toggleTerminal.label": "Toggle terminal",
	"settingsCore.keybinding.toggleTerminal.description":
		"Show or hide the terminal panel.",
	"settingsCore.keybinding.quit.label": "Quit",
	"settingsCore.keybinding.quit.description":
		"Quit the app. Holding avoids quitting by accident; set the hold time to 0 for an immediate quit.",
	"settingsCore.keybindingsTitle": "Keybindings",
	"settingsCore.keybindingsDescription":
		"Click a shortcut to record a new one. Changes are saved to local keybindings.json file",
	"settingsCore.openKeybindingsFile": "Open keybindings.json",
	"settingsCore.resetToDefaults": "Reset to defaults",
	"settingsCore.keybindingsSaveFailed":
		"Could not save keybindings: {error}",
	"settingsCore.modifierHintMac": "⌘, ⌃, or ⌥",
	"settingsCore.modifierHintOther": "Ctrl or Alt",
	"settingsCore.recorderTitle":
		"Click, then press a shortcut with {modifierHint}, or F1–F24. Esc cancels, Backspace unbinds.",
	"settingsCore.useModifierOrFunction":
		"Use {modifierHint}, or F1–F24",
	"settingsCore.pressShortcut": "Press shortcut…",
	"settingsCore.unbound": "Unbound",
	"settingsCore.alsoAssignedTo": "Also assigned to “{conflict}”.",
	"settingsCore.holdSecondsLabel": "Hold (s)",
	"settingsCore.holdTimeSeconds": "hold time in seconds",

	// Notifications
	"settingsCore.desktopNotifications": "Desktop notifications",
	"settingsCore.desktopNotificationsDescription":
		"Notify only while the Hopline window is in the background. Clicking a notification opens its session.",
	"settingsCore.notificationsBlocked":
		"Notifications are blocked in system settings.",
	"settingsCore.allowedBySystem": "Allowed by system",
	"settingsCore.checking": "Checking…",
	"settingsCore.checkPermission": "Check permission",
	"settingsCore.allowNotifications": "Allow notifications",
	"settingsCore.eventColumn": "Event",
	"settingsCore.notifyColumn": "Notify",
	"settingsCore.soundColumn": "Sound",
	"settingsCore.taskCompletionLabel": "Task completed",
	"settingsCore.taskCompletionDescription":
		"When Hopline finishes a task or turn.",
	"settingsCore.approvalNeededLabel": "Approval needed",
	"settingsCore.approvalNeededDescription":
		"When a tool is waiting for your approval.",
	"settingsCore.questionAskedLabel": "Question asked",
	"settingsCore.questionAskedDescription":
		"When Hopline needs an answer before continuing.",
	"settingsCore.sessionErrorLabel": "Session error",
	"settingsCore.sessionErrorDescription":
		"When a task stops because of an error.",
	"settingsCore.notificationsSuffix": "notifications",
	"settingsCore.soundSuffix": "sound",

	// Import
	"settingsCore.importTitle": "Import",
	"settingsCore.importDescription":
		"Bring your conversation history from other coding tools into Hopline. Imported sessions show up in your history and can be continued here.",
	"settingsCore.importSessions": "Import sessions",
	"settingsCore.notDetected": "Not detected on this machine",
	"settingsCore.noSessionsFound": "No sessions found",
	"settingsCore.sessionFoundOne": "{count} session found",
	"settingsCore.sessionsFoundMany": "{count} sessions found",
	"settingsCore.alreadyImported": "{found} · {imported} already imported",
	"settingsCore.scanning": "Scanning…",
	"settingsCore.scanFailed": "Scan failed",
	"settingsCore.scanError": "Couldn't scan for sessions: {error}",
	"settingsCore.importDialogTitle": "Import sessions",
	"settingsCore.importDialogDescription":
		"Bring your conversation history from other coding tools into Hopline. Imported sessions appear in your history and can be continued here.",
	"settingsCore.scanningForSessions": "Scanning for sessions…",
	"settingsCore.noImportableSessions":
		"Hopline looks for local history from Claude Code, Codex, and opencode. Nothing importable turned up on this machine.",
	"settingsCore.filterSessions": "Filter sessions",
	"settingsCore.filterByTitleOrFolder": "Filter by title or folder",
	"settingsCore.selectAllSessions": "Select all sessions",
	"settingsCore.selectAllToolSessions": "Select all {tool} sessions",
	"settingsCore.selectedOf": "{selected} of {total} selected",
	"settingsCore.selectedCount": "{count} selected",
	"settingsCore.importedBadge": "Imported",
	"settingsCore.messageOne": "{count} message",
	"settingsCore.messageMany": "{count} messages",
	"settingsCore.noSessionsMatch": 'No sessions match "{query}".',
	"settingsCore.importingSessions": "Importing sessions…",
	"settingsCore.importedSummaryOne": "Imported {count} session.",
	"settingsCore.importedSummaryMany": "Imported {count} sessions.",
	"settingsCore.noSessionsImported": "No sessions were imported.",
	"settingsCore.failuresCount": "{count} failed.",
	"settingsCore.importedInHistory": "They're in your history now.",
	"settingsCore.importAction": "Import",
	"settingsCore.importActionCount": "Import {count}",
	"settingsCore.importSessionAria": 'Import "{title}"',
	"settingsCore.importingAction": "Importing…",
	"settingsCore.done": "Done",
	"settingsCore.availableCount": "{count} available",

	// Export diagnostics dialog
	"settingsCore.diagnosticsExported": "Diagnostics exported",
	"settingsCore.exportDiagnosticsTitle": "Export diagnostics",
	"settingsCore.exportDiagnosticsDescription":
		"Saves a text file with app info, recent logs, and the metadata of the sessions you pick. Prompts, conversation contents, and API keys are never included.",
	"settingsCore.sessions": "Sessions",
	"settingsCore.loadingSessions": "Loading sessions…",
	"settingsCore.noLocalSessions":
		"No local sessions on this machine yet.",
	"settingsCore.diagnosticsCancel": "Cancel",
	"settingsCore.diagnosticsExport": "Export",

	// Model ID input
	"settingsCore.removeModel": "Remove {model}",
	"settingsCore.modelIdPlaceholder": "Type model ID and press Enter",

	// In-use badge
	"settingsCore.inUse": "In use",

	// Audio model badges
	"settingsCore.realtime": "Realtime",
	"settingsCore.transcription": "Transcription",
	"settingsCore.realtimeTitle": "Live audio with streaming updates",
	"settingsCore.transcriptionTitle": "Audio-to-text transcription",
	"settingsCore.streamingNotSupported": "Streaming not supported",

	// Web search provider guidance
	"settingsCore.webSearchReady":
		"Ready to use with {providers} on models that support web search.",
	"settingsCore.webSearchNonePrefix":
		"None of your connected providers support built-in web search, so this setting has no effect yet.",
	"settingsCore.connectProvider": "Connect a provider",
	"settingsCore.connectProviderInSettings":
		"Connect a provider in Settings",
	"settingsCore.thatSupportsIt": "that supports it.",

	// Local runtime setup
	"settingsCore.checkAgain": "Check again",
	"settingsCore.copyCommand": "Copy command",
	"settingsCore.copied": "Copied",
	"settingsCore.copy": "Copy",
	"settingsCore.downloadOllamaMac": "Download Ollama for macOS",
	"settingsCore.downloadOllamaWindows": "Download Ollama for Windows",
	"settingsCore.installOllama": "Install Ollama.",
	"settingsCore.installOllamaDescription":
		"It's free, open source, and runs models on your own hardware.",
	"settingsCore.orWithHomebrew": "Or with Homebrew:",
	"settingsCore.openOllama": "Open Ollama.",
	"settingsCore.linuxService":
		"The installer starts it as a background service.",
	"settingsCore.backgroundService":
		"It runs in the background from the menu bar or system tray.",
	"settingsCore.comeBackHere": "Come back here.",
	"settingsCore.comeBackOllama":
		"This page notices Ollama on its own, then you can download a model.",
	"settingsCore.installLmStudio": "Install LM Studio.",
	"settingsCore.installLmStudioDescription":
		"It's free, with its own model browser and chat app.",
	"settingsCore.downloadLmStudio": "Download LM Studio",
	"settingsCore.orHeadless":
		"Or install just the background service, without the app:",
	"settingsCore.openLmStudioOnce": "Open LM Studio once.",
	"settingsCore.openLmStudioOnceDescription":
		"After that, Hopline can start it for you.",
	"settingsCore.comeBackLmStudio":
		"This page notices LM Studio on its own, then you can download a model.",
	"settingsCore.checkingFor": "Checking for {name}…",
	"settingsCore.cantReach": "Can't reach {name} at {url}",
	"settingsCore.cantReachDescription":
		"Make sure the server is running and reachable from this computer, or change the URL under Provider → BYOK → {name}.",
	"settingsCore.installedNotRunning": "{name} is installed but not running",
	"settingsCore.installedNotRunningDescription":
		"Start it to download and run models. It keeps running in the background after you close Hopline.",
	"settingsCore.starting": "Starting {name}…",
	"settingsCore.startRuntime": "Start {name}",
	"settingsCore.notInstalled": "{name} isn't installed",
};

export const zhCN: Record<string, string> = {
	// General (settings-view.tsx, remaining rows)
	"settingsCore.telemetry": "遥测",
	"settingsCore.telemetryDescription":
		"启用错误与使用情况报告，以帮助改进 Hopline。",
	"settingsCore.telemetryFailed": "更新遥测设置失败：{error}",
	"settingsCore.newUserExperience": "新用户体验",
	"settingsCore.newUserExperienceDescription":
		"重播新用户首次打开 Hopline 时看到的初次使用体验。",
	"settingsCore.replay": "重播",
	"settingsCore.accentViolet": "紫罗兰",
	"settingsCore.accentGraphite": "石墨",
	"settingsCore.accentCyan": "青色",
	"settingsCore.accentPink": "粉色",
	"settingsCore.accentEspresso": "浓缩咖啡",
	"settingsCore.accentEmber": "余烬",

	// Providers / misc (settings-view.tsx)
	"settingsCore.saveProviderSettingsFailed":
		"保存提供商 {id} 的设置失败：{message}",
	"settingsCore.signInToProviderFailed": "登录 {id} 失败：{message}",
	"settingsCore.addProviderTitle": "添加提供商",
	"settingsCore.addProviderDescription":
		"添加一个兼容 OpenAI 的提供商并选择其可用模型。",
	"settingsCore.loadingProviders": "正在加载提供商…",
	"settingsCore.loadProvidersFailed": "加载提供商失败：{error}",
	"settingsCore.comingSoon": "{section} 设置即将推出。",

	// About
	"settingsCore.thirdPartyNotices": "第三方声明",
	"settingsCore.thirdPartyNoticesDescription":
		"Hopline 中包含的开源软件许可证。",
	"settingsCore.viewNotices": "查看声明",
	"settingsCore.updateDownloaded":
		"版本 {version} 已下载，下次启动 Hopline 时将使用。",
	"settingsCore.downloadingUpdate": "正在下载版本 {version}…",
	"settingsCore.updateCheckFailed": "上次检查失败：{error}",
	"settingsCore.upToDate": "您已是最新版本。",
	"settingsCore.updatesDesktopOnly": "更新检查仅在桌面应用中可用。",
	"settingsCore.restartToUpdate": "重启以更新",
	"settingsCore.checkForUpdates": "检查更新",
	"settingsCore.loadingReleaseNotes": "正在加载发布说明…",
	"settingsCore.openReleaseOnGitHub": "在 GitHub 上打开此版本",
	"settingsCore.installed": "已安装",
	"settingsCore.highlights": "亮点",
	"settingsCore.highlightsDescription": "快速了解近期最重要的新增功能。",
	"settingsCore.showWhatsNew": "查看新功能",
	"settingsCore.reportIssue": "报告问题",
	"settingsCore.reportIssueDescription":
		"发现了错误或有需求？请在 GitHub 上提交 issue。",
	"settingsCore.openGitHubIssues": "打开 GitHub Issues",
	"settingsCore.releaseNotes": "发布说明",
	"settingsCore.fullChangelog": "完整更新日志",
	"settingsCore.changelogUnavailable":
		"此版本中没有可用的发布说明。完整更新日志可在 GitHub 上查看。",
	"settingsCore.whatsNewEyebrow": "Hopline 的新功能",
	"settingsCore.seeAllChanges": "查看所有更改",
	"settingsCore.openConnectors": "打开 Connectors",
	"settingsCore.getStarted": "开始使用",
	"settingsCore.example": "示例",
	"settingsCore.connectorsSpotlightDescription":
		"Gmail、Slack、日历、Linear、Notion 等数百个应用，一键连接。Hopline 会从中获取上下文并代表你执行操作。",

	// Account
	"settingsCore.accountTitle": "Hopline 账户",
	"settingsCore.staleSidecar":
		"桌面 sidecar 正在运行较旧的构建，不支持账户命令。请重启 sidecar 或重新加载应用，然后重试。",
	"settingsCore.retry": "重试",
	"settingsCore.signInTitle": "登录 Hopline",
	"settingsCore.signInDescription":
		"连接您的 Hopline 账户以查看额度、使用情况、账单和组织详情。",
	"settingsCore.signingIn": "正在登录",
	"settingsCore.signIn": "登录",
	"settingsCore.cancel": "取消",
	"settingsCore.createAccount": "创建账户",
	"settingsCore.confirmCodeInBrowser": "请在浏览器中确认此代码：",
	"settingsCore.signOut": "退出登录",
	"settingsCore.signingOut": "正在退出",
	"settingsCore.headerDescription":
		"一个账户即可使用来自 Anthropic、OpenAI、Google 等的最新模型。按量付费，或使用 ClinePass 订阅。",
	"settingsCore.tabOverview": "概览",
	"settingsCore.tabUsage": "使用情况",
	"settingsCore.tabBilling": "账单",
	"settingsCore.memberSince": "加入于 {date}",
	"settingsCore.privacySettings": "隐私设置",
	"settingsCore.openDashboard": "打开仪表盘",
	"settingsCore.hoplinePassOrgNote":
		"组织账户无法使用 ClinePass。请切换到下面的个人账户以使用。",
	"settingsCore.hoplinePassNote":
		"选择 ClinePass 提供商以使用这些模型。其他模型使用您的额度。",
	"settingsCore.includedModels": "包含的模型",
	"settingsCore.manage": "管理",
	"settingsCore.balanceTitleOrg": "{name} 余额",
	"settingsCore.creditsBalance": "额度余额",
	"settingsCore.credit": "充值",
	"settingsCore.personalAccountCredits": "个人账户：{amount} 额度",
	"settingsCore.organizations": "组织",
	"settingsCore.create": "创建",
	"settingsCore.personal": "个人",
	"settingsCore.personalAccount": "个人账户",
	"settingsCore.active": "当前使用中",
	"settingsCore.switch": "切换",
	"settingsCore.usageDescriptionOrg": "{name} 的近期 API 使用情况和令牌消耗。",
	"settingsCore.usageDescription":
		"所有提供商的近期 API 使用情况和令牌消耗。",
	"settingsCore.modelColumn": "模型",
	"settingsCore.tokensColumn": "令牌",
	"settingsCore.creditsColumn": "额度",
	"settingsCore.timeColumn": "时间",
	"settingsCore.noUsageTransactions": "尚无使用记录。",
	"settingsCore.seeMore": "查看更多",
	"settingsCore.billingDescription": "付款历史和额度购买记录。",
	"settingsCore.noPaymentTransactions": "尚无付款记录。",
	"settingsCore.dateColumn": "日期",
	"settingsCore.amountColumn": "金额",

	// Hub panel
	"settingsCore.hubDescription": "重启本地 hub 以停止活动会话并重新连接客户端。",
	"settingsCore.hubRestarting": "正在重启…",
	"settingsCore.hubRestart": "重启 Hub",
	"settingsCore.hubLoading": "正在加载 hub…",
	"settingsCore.connectedClients": "已连接的客户端",
	"settingsCore.connectedAt": "连接于 {date}",
	"settingsCore.noConnectedClients": "暂无已连接的客户端。",
	"settingsCore.recentEvents": "近期事件",
	"settingsCore.noRecentEvents": "暂无近期事件。桌面应用运行时会记录活动。",
	"settingsCore.hubConfirmTitle": "重启 Hopline Hub？",
	"settingsCore.hubConfirmDescription":
		"这将停止本地 hub 及其活动会话，然后启动一个新的 hub。已连接的桌面、CLI 和 VS Code 客户端将断开并重新连接。",
	"settingsCore.hubCancel": "取消",

	// Debug
	"settingsCore.debugTitle": "调试",
	"settingsCore.debugDescription": "用于排查 Hopline 问题的工具。",
	"settingsCore.diagnostics": "诊断",
	"settingsCore.diagnosticsDescription":
		"将应用信息、近期日志和您所选会话的元数据导出为文件，以便在报告问题时附带。",
	"settingsCore.debugExport": "导出…",

	// Keybindings
	"settingsCore.keybinding.newSession.label": "新建会话",
	"settingsCore.keybinding.newSession.description": "开始一个新的会话。",
	"settingsCore.keybinding.commandBar.label": "搜索会话",
	"settingsCore.keybinding.commandBar.description": "打开会话搜索栏。",
	"settingsCore.keybinding.openSettings.label": "打开设置",
	"settingsCore.keybinding.openSettings.description": "打开设置界面。",
	"settingsCore.keybinding.toggleTerminal.label": "切换终端",
	"settingsCore.keybinding.toggleTerminal.description": "显示或隐藏终端面板。",
	"settingsCore.keybinding.quit.label": "退出",
	"settingsCore.keybinding.quit.description":
		"退出应用。长按可避免误退；将保持时长设为 0 可立即退出。",
	"settingsCore.keybindingsTitle": "快捷键",
	"settingsCore.keybindingsDescription":
		"点击快捷键以录制新的快捷键。更改会保存到本地 keybindings.json 文件",
	"settingsCore.openKeybindingsFile": "打开 keybindings.json",
	"settingsCore.resetToDefaults": "恢复默认设置",
	"settingsCore.keybindingsSaveFailed": "无法保存快捷键：{error}",
	"settingsCore.modifierHintMac": "⌘、⌃ 或 ⌥",
	"settingsCore.modifierHintOther": "Ctrl 或 Alt",
	"settingsCore.recorderTitle":
		"单击，然后按下带 {modifierHint} 的快捷键，或 F1–F24。Esc 取消，Backspace 解除绑定。",
	"settingsCore.useModifierOrFunction": "请使用 {modifierHint}，或 F1–F24",
	"settingsCore.pressShortcut": "按快捷键…",
	"settingsCore.unbound": "未绑定",
	"settingsCore.alsoAssignedTo": "同时分配给“{conflict}”。",
	"settingsCore.holdSecondsLabel": "保持（秒）",
	"settingsCore.holdTimeSeconds": "保持时长（秒）",

	// Notifications
	"settingsCore.desktopNotifications": "桌面通知",
	"settingsCore.desktopNotificationsDescription":
		"仅在 Hopline 窗口位于后台时通知。点击通知可打开其会话。",
	"settingsCore.notificationsBlocked": "通知已在系统设置中被阻止。",
	"settingsCore.allowedBySystem": "系统已允许",
	"settingsCore.checking": "正在检查…",
	"settingsCore.checkPermission": "检查权限",
	"settingsCore.allowNotifications": "允许通知",
	"settingsCore.eventColumn": "事件",
	"settingsCore.notifyColumn": "通知",
	"settingsCore.soundColumn": "声音",
	"settingsCore.taskCompletionLabel": "任务已完成",
	"settingsCore.taskCompletionDescription": "当 Hopline 完成任务或一轮对话时。",
	"settingsCore.approvalNeededLabel": "需要批准",
	"settingsCore.approvalNeededDescription": "当某个工具正在等待您的批准时。",
	"settingsCore.questionAskedLabel": "已提问",
	"settingsCore.questionAskedDescription": "当 Hopline 需要回答后才能继续时。",
	"settingsCore.sessionErrorLabel": "会话错误",
	"settingsCore.sessionErrorDescription": "当任务因错误停止时。",
	"settingsCore.notificationsSuffix": "通知",
	"settingsCore.soundSuffix": "声音",

	// Import
	"settingsCore.importTitle": "导入",
	"settingsCore.importDescription":
		"将其他编程工具的对话历史导入 Hopline。已导入的会话会显示在您的历史记录中，并可在此继续。",
	"settingsCore.importSessions": "导入会话",
	"settingsCore.notDetected": "未在此设备上检测到",
	"settingsCore.noSessionsFound": "未找到会话",
	"settingsCore.sessionFoundOne": "{count} 个会话已找到",
	"settingsCore.sessionsFoundMany": "{count} 个会话已找到",
	"settingsCore.alreadyImported": "{found} · 已导入 {imported} 个",
	"settingsCore.scanning": "正在扫描…",
	"settingsCore.scanFailed": "扫描失败",
	"settingsCore.scanError": "无法扫描会话：{error}",
	"settingsCore.importDialogTitle": "导入会话",
	"settingsCore.importDialogDescription":
		"将其他编程工具的对话历史导入 Hopline。已导入的会话会显示在你的历史记录中，并可在此继续。",
	"settingsCore.scanningForSessions": "正在扫描会话…",
	"settingsCore.noImportableSessions":
		"Hopline 会在此设备上查找 Claude Code、Codex 和 opencode 的本地历史。此设备上没有可导入的内容。",
	"settingsCore.filterSessions": "筛选会话",
	"settingsCore.filterByTitleOrFolder": "按标题或文件夹筛选",
	"settingsCore.selectAllSessions": "选择所有会话",
	"settingsCore.selectAllToolSessions": "选择所有 {tool} 会话",
	"settingsCore.selectedOf": "已选择 {selected} / {total}",
	"settingsCore.selectedCount": "已选择 {count} 个",
	"settingsCore.importedBadge": "已导入",
	"settingsCore.messageOne": "{count} 条消息",
	"settingsCore.messageMany": "{count} 条消息",
	"settingsCore.noSessionsMatch": '没有与“{query}”匹配的会话。',
	"settingsCore.importingSessions": "正在导入会话…",
	"settingsCore.importedSummaryOne": "已导入 {count} 个会话。",
	"settingsCore.importedSummaryMany": "已导入 {count} 个会话。",
	"settingsCore.noSessionsImported": "没有导入任何会话。",
	"settingsCore.failuresCount": "{count} 个失败。",
	"settingsCore.importedInHistory": "它们现在已出现在你的历史记录中。",
	"settingsCore.importAction": "导入",
	"settingsCore.importActionCount": "导入 {count} 个",
	"settingsCore.importSessionAria": '导入“{title}”',
	"settingsCore.importingAction": "正在导入…",
	"settingsCore.done": "完成",
	"settingsCore.availableCount": "{count} 个可用",

	// Export diagnostics dialog
	"settingsCore.diagnosticsExported": "诊断信息已导出",
	"settingsCore.exportDiagnosticsTitle": "导出诊断信息",
	"settingsCore.exportDiagnosticsDescription":
		"保存一个文本文件，其中包含应用信息、近期日志和您所选会话的元数据。提示词、对话内容和 API 密钥永远不会包含在内。",
	"settingsCore.sessions": "会话",
	"settingsCore.loadingSessions": "正在加载会话…",
	"settingsCore.noLocalSessions": "此设备上尚无本地会话。",
	"settingsCore.diagnosticsCancel": "取消",
	"settingsCore.diagnosticsExport": "导出",

	// Model ID input
	"settingsCore.removeModel": "移除 {model}",
	"settingsCore.modelIdPlaceholder": "输入模型 ID 并按 Enter",

	// In-use badge
	"settingsCore.inUse": "正在使用",

	// Audio model badges
	"settingsCore.realtime": "实时",
	"settingsCore.transcription": "转录",
	"settingsCore.realtimeTitle": "支持流式更新的实时音频",
	"settingsCore.transcriptionTitle": "音频转文字",
	"settingsCore.streamingNotSupported": "不支持流式传输",

	// Web search provider guidance
	"settingsCore.webSearchReady": "可在支持网络搜索的模型上使用 {providers}。",
	"settingsCore.webSearchNonePrefix":
		"您连接的提供商都不支持内置网络搜索，因此此设置目前不起作用。",
	"settingsCore.connectProvider": "连接提供商",
	"settingsCore.connectProviderInSettings": "在设置中连接提供商",
	"settingsCore.thatSupportsIt": "以便使用此设置。",

	// Local runtime setup
	"settingsCore.checkAgain": "再次检查",
	"settingsCore.copyCommand": "复制命令",
	"settingsCore.copied": "已复制",
	"settingsCore.copy": "复制",
	"settingsCore.downloadOllamaMac": "为 macOS 下载 Ollama",
	"settingsCore.downloadOllamaWindows": "为 Windows 下载 Ollama",
	"settingsCore.installOllama": "安装 Ollama。",
	"settingsCore.installOllamaDescription":
		"它是免费开源软件，可在您自己的硬件上运行模型。",
	"settingsCore.orWithHomebrew": "或使用 Homebrew：",
	"settingsCore.openOllama": "打开 Ollama。",
	"settingsCore.linuxService": "安装程序会将其作为后台服务启动。",
	"settingsCore.backgroundService": "它会从菜单栏或系统托盘在后台运行。",
	"settingsCore.comeBackHere": "返回此处。",
	"settingsCore.comeBackOllama":
		"此页面会自动检测到 Ollama，之后您可以下载模型。",
	"settingsCore.installLmStudio": "安装 LM Studio。",
	"settingsCore.installLmStudioDescription":
		"它是免费软件，自带模型浏览器和聊天应用。",
	"settingsCore.downloadLmStudio": "下载 LM Studio",
	"settingsCore.orHeadless": "或仅安装后台服务，不安装应用：",
	"settingsCore.openLmStudioOnce": "打开一次 LM Studio。",
	"settingsCore.openLmStudioOnceDescription": "之后，Hopline 可以为您启动它。",
	"settingsCore.comeBackLmStudio":
		"此页面会自动检测到 LM Studio，之后您可以下载模型。",
	"settingsCore.checkingFor": "正在检查 {name}…",
	"settingsCore.cantReach": "无法连接到 {name}（{url}）",
	"settingsCore.cantReachDescription":
		"请确保服务器正在运行且本机可访问，或在「提供商 → BYOK → {name}」下更改 URL。",
	"settingsCore.installedNotRunning": "{name} 已安装但未运行",
	"settingsCore.installedNotRunningDescription":
		"启动它以下载和运行模型。关闭 Hopline 后它会继续在后台运行。",
	"settingsCore.starting": "正在启动 {name}…",
	"settingsCore.startRuntime": "启动 {name}",
	"settingsCore.notInstalled": "{name} 未安装",
};
