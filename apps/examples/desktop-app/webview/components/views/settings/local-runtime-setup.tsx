"use client";

import {
	LOCAL_RUNTIMES,
	type LocalModelsStatus,
	type LocalRuntime,
} from "@hopline/shared/browser";
import { Check, Copy, Download, Loader2, Play, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/contexts/locale-context";
import { openExternalUrl } from "@/lib/desktop-client";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import { cn } from "@/lib/utils";

const LINUX_INSTALL_COMMAND = "curl -fsSL https://ollama.com/install.sh | sh";
const LMSTUDIO_DOWNLOAD_URL = "https://lmstudio.ai/download";
const LMSTUDIO_HEADLESS_INSTALL_COMMAND =
	"curl -fsSL https://lmstudio.ai/install.sh | bash";
const LMSTUDIO_HEADLESS_INSTALL_COMMAND_WINDOWS =
	"irm https://lmstudio.ai/install.ps1 | iex";

const DOWNLOADS: Record<string, { labelKey: string; url: string }> = {
	darwin: {
		labelKey: "settingsCore.downloadOllamaMac",
		url: "https://ollama.com/download/mac",
	},
	win32: {
		labelKey: "settingsCore.downloadOllamaWindows",
		url: "https://ollama.com/download/windows",
	},
};

function StatusLine({
	tone,
	children,
	refreshing,
	onRefresh,
}: {
	tone: "pending" | "ok" | "error";
	children: React.ReactNode;
	refreshing: boolean;
	onRefresh: () => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	return (
		<div className="flex items-center gap-2 text-sm">
			<span
				className={cn(
					"inline-block size-2 shrink-0 rounded-full",
					tone === "ok"
						? "bg-emerald-500"
						: tone === "error"
							? "bg-destructive"
							: "bg-muted-foreground/40",
				)}
			/>
			<span className="flex-1 text-foreground">{children}</span>
			<Button
				aria-label={te("settingsCore.checkAgain")}
				disabled={refreshing}
				onClick={onRefresh}
				size="icon"
				title={te("settingsCore.checkAgain")}
				type="button"
				variant="ghost"
			>
				<RefreshCw className={refreshing ? "animate-spin" : ""} />
			</Button>
		</div>
	);
}

function CopyableCommand({ command }: { command: string }) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [copied, setCopied] = useState(false);
	return (
		<div className="flex items-center gap-2 rounded-md border bg-muted/40 py-1 pr-1 pl-3">
			<code className="flex-1 overflow-x-auto whitespace-nowrap text-xs">
				{command}
			</code>
			<Button
				aria-label={te("settingsCore.copyCommand")}
				onClick={() => {
					void navigator.clipboard.writeText(command).then(() => {
						setCopied(true);
						window.setTimeout(() => setCopied(false), 1500);
					});
				}}
				size="xs"
				type="button"
				variant="ghost"
			>
				{copied ? <Check /> : <Copy />}
				{copied ? te("settingsCore.copied") : te("settingsCore.copy")}
			</Button>
		</div>
	);
}

function OllamaInstallSteps({ platform }: { platform: string }) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const download = DOWNLOADS[platform];
	return (
		<ol className="flex list-decimal flex-col gap-3 pl-5 text-sm text-muted-foreground marker:text-muted-foreground">
			<li>
				<span className="text-foreground">
					{te("settingsCore.installOllama")}
				</span>{" "}
				{te("settingsCore.installOllamaDescription")}
				<div className="mt-2 flex flex-col gap-2">
					{download ? (
						<div>
							<Button
								onClick={() => void openExternalUrl(download.url)}
								size="sm"
								type="button"
							>
								<Download />
								{te(download.labelKey)}
							</Button>
						</div>
					) : (
						<CopyableCommand command={LINUX_INSTALL_COMMAND} />
					)}
					{platform === "darwin" ? (
						<span className="text-xs">
							{te("settingsCore.orWithHomebrew")} <code>brew install ollama</code>
						</span>
					) : null}
				</div>
			</li>
			<li>
				<span className="text-foreground">{te("settingsCore.openOllama")}</span>{" "}
				{platform === "linux"
					? te("settingsCore.linuxService")
					: te("settingsCore.backgroundService")}
			</li>
			<li>
				<span className="text-foreground">{te("settingsCore.comeBackHere")}</span>{" "}
				{te("settingsCore.comeBackOllama")}
			</li>
		</ol>
	);
}

function LmStudioInstallSteps({ platform }: { platform: string }) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	return (
		<ol className="flex list-decimal flex-col gap-3 pl-5 text-sm text-muted-foreground marker:text-muted-foreground">
			<li>
				<span className="text-foreground">
					{te("settingsCore.installLmStudio")}
				</span>{" "}
				{te("settingsCore.installLmStudioDescription")}
				<div className="mt-2 flex flex-col gap-2">
					<div>
						<Button
							onClick={() => void openExternalUrl(LMSTUDIO_DOWNLOAD_URL)}
							size="sm"
							type="button"
						>
							<Download />
							{te("settingsCore.downloadLmStudio")}
						</Button>
					</div>
					<span className="text-xs">{te("settingsCore.orHeadless")}</span>
					<CopyableCommand
						command={
							platform === "win32"
								? LMSTUDIO_HEADLESS_INSTALL_COMMAND_WINDOWS
								: LMSTUDIO_HEADLESS_INSTALL_COMMAND
						}
					/>
				</div>
			</li>
			<li>
				<span className="text-foreground">
					{te("settingsCore.openLmStudioOnce")}
				</span>{" "}
				{te("settingsCore.openLmStudioOnceDescription")}
			</li>
			<li>
				<span className="text-foreground">{te("settingsCore.comeBackHere")}</span>{" "}
				{te("settingsCore.comeBackLmStudio")}
			</li>
		</ol>
	);
}

export function LocalRuntimeSetup({
	runtime,
	status,
	refreshing,
	onRefresh,
	onStart,
}: {
	runtime: LocalRuntime;
	status: LocalModelsStatus | undefined;
	refreshing: boolean;
	onRefresh: () => void;
	onStart: () => Promise<void>;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [starting, setStarting] = useState(false);
	const [startError, setStartError] = useState<string>();
	const { name, defaultBaseUrl } = LOCAL_RUNTIMES[runtime];

	if (!status) {
		return (
			<StatusLine onRefresh={onRefresh} refreshing={refreshing} tone="pending">
				{te("settingsCore.checkingFor", { name })}
			</StatusLine>
		);
	}

	if (status.reachable) return null;

	const url = status.baseUrl || defaultBaseUrl;
	const install = status.install;
	if (install && !install.localServer) {
		return (
			<div className="flex flex-col gap-2">
				<StatusLine onRefresh={onRefresh} refreshing={refreshing} tone="error">
					{te("settingsCore.cantReach", { name, url })}
				</StatusLine>
				<p className="text-sm text-muted-foreground">
					{te("settingsCore.cantReachDescription", { name })}
				</p>
			</div>
		);
	}

	if (install?.installed) {
		const start = async () => {
			setStarting(true);
			setStartError(undefined);
			try {
				await onStart();
			} catch (error) {
				setStartError(error instanceof Error ? error.message : String(error));
			} finally {
				setStarting(false);
			}
		};
		return (
			<div className="flex flex-col gap-3 rounded-lg border bg-card px-4 py-3">
				<StatusLine onRefresh={onRefresh} refreshing={refreshing} tone="error">
					{te("settingsCore.installedNotRunning", { name })}
				</StatusLine>
				<p className="text-sm text-muted-foreground">
					{te("settingsCore.installedNotRunningDescription")}
				</p>
				<div>
					<Button
						disabled={starting}
						onClick={() => void start()}
						size="sm"
						type="button"
					>
						{starting ? <Loader2 className="animate-spin" /> : <Play />}
						{starting
							? te("settingsCore.starting", { name })
							: te("settingsCore.startRuntime", { name })}
					</Button>
				</div>
				{startError ? (
					<p className="text-xs text-destructive" role="alert">
						{startError}
					</p>
				) : null}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-3 rounded-lg border bg-card px-4 py-3">
			<StatusLine onRefresh={onRefresh} refreshing={refreshing} tone="error">
				{te("settingsCore.notInstalled", { name })}
			</StatusLine>
			{runtime === "ollama" ? (
				<OllamaInstallSteps platform={status.hardware.platform} />
			) : (
				<LmStudioInstallSteps platform={status.hardware.platform} />
			)}
		</div>
	);
}
