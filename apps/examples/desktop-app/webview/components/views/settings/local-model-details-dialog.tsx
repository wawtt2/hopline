"use client";

import {
	formatGb,
	isPinnedLoaded,
	LOCAL_RUNTIMES,
	type LocalModelDetails,
	type LocalModelsStatus,
	type LocalRuntime,
} from "@hopline/shared/browser";
import { ChevronRight, Loader2 } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { desktopClient, openExternalUrl } from "@/lib/desktop-client";
import { useLocale } from "@/contexts/locale-context";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en as settingsProvidersEn, zhCN as settingsProvidersZhCN } from "@/lib/i18n-ext/settings-providers";

const MODELFILE_DOCS_URL =
	"https://github.com/ollama/ollama/blob/main/docs/modelfile.md";

type ExtT = (key: string, vars?: Record<string, string | number>) => string;

/** Sampling options from Ollama's Modelfile reference, with its documented defaults. */
const SAMPLING_OPTIONS: { key: string; labelKey: string; fallback: string; fallbackKey?: string }[] = [
	{ key: "temperature", labelKey: "settingsProviders.localDetails.sampling.temperature", fallback: "0.8" },
	{ key: "top_p", labelKey: "settingsProviders.localDetails.sampling.top_p", fallback: "0.9" },
	{ key: "top_k", labelKey: "settingsProviders.localDetails.sampling.top_k", fallback: "40" },
	{ key: "min_p", labelKey: "settingsProviders.localDetails.sampling.min_p", fallback: "0.0" },
	{ key: "repeat_penalty", labelKey: "settingsProviders.localDetails.sampling.repeat_penalty", fallback: "1.1" },
	{ key: "repeat_last_n", labelKey: "settingsProviders.localDetails.sampling.repeat_last_n", fallback: "64" },
	{ key: "num_predict", labelKey: "settingsProviders.localDetails.sampling.num_predict", fallback: "", fallbackKey: "settingsProviders.localDetails.fallbackNoLimit" },
	{ key: "seed", labelKey: "settingsProviders.localDetails.sampling.seed", fallback: "", fallbackKey: "settingsProviders.localDetails.fallbackRandom" },
];

/** The LM Studio load settings worth showing, by their REST API name. */
const LOAD_CONFIG_LABEL_KEYS: Record<string, string> = {
	context_length: "settingsProviders.localDetails.loadConfig.context_length",
	flash_attention: "settingsProviders.localDetails.loadConfig.flash_attention",
	offload_kv_cache_to_gpu: "settingsProviders.localDetails.loadConfig.offload_kv_cache_to_gpu",
	eval_batch_size: "settingsProviders.localDetails.loadConfig.eval_batch_size",
	parallel: "settingsProviders.localDetails.loadConfig.parallel",
	num_experts: "settingsProviders.localDetails.loadConfig.num_experts",
	speculative_draft_model: "settingsProviders.localDetails.loadConfig.speculative_draft_model",
};

const formatConfigValue = (value: string | number | boolean, t: ExtT) =>
	typeof value === "boolean" ? (value ? t("settingsProviders.localDetails.on") : t("settingsProviders.localDetails.off")) : value.toLocaleString();

const CAPABILITY_LABEL_KEYS: Record<string, string> = {
	completion: "settingsProviders.localDetails.capability.completion",
	tools: "settingsProviders.localDetails.capability.tools",
	thinking: "settingsProviders.localDetails.capability.thinking",
	vision: "settingsProviders.localDetails.capability.vision",
	insert: "settingsProviders.localDetails.capability.insert",
	embedding: "settingsProviders.localDetails.capability.embedding",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-3">
			<h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
				{title}
			</h3>
			{children}
		</section>
	);
}

function ReadOnlyField({
	label,
	option,
	value,
	hint,
}: {
	label: string;
	option?: string;
	value: string;
	hint?: string;
}) {
	return (
		<div className="flex flex-col gap-1">
			<span className="flex items-baseline justify-between gap-2 text-xs text-foreground">
				{label}
				{option ? (
					<code className="text-[11px] text-muted-foreground">{option}</code>
				) : null}
			</span>
			<Input
				aria-label={label}
				className="h-8 text-sm"
				disabled
				value={value}
			/>
			{hint ? (
				<span className="text-[11px] text-muted-foreground">{hint}</span>
			) : null}
		</div>
	);
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
	return (
		<div className="flex flex-col">
			<span className="text-[11px] text-muted-foreground">{label}</span>
			<span className="text-sm text-foreground">{value || "-"}</span>
		</div>
	);
}

function TextBlock({ title, text }: { title: string; text: string }) {
	return (
		<Collapsible>
			<CollapsibleTrigger className="group flex items-center gap-1 text-sm text-foreground hover:underline">
				<ChevronRight className="size-3.5 transition-transform group-data-[state=open]:rotate-90" />
				{title}
			</CollapsibleTrigger>
			<CollapsibleContent>
				<Textarea
					aria-label={title}
					className="mt-2 h-48 resize-y font-mono text-xs"
					readOnly
					value={text.trim()}
				/>
			</CollapsibleContent>
		</Collapsible>
	);
}

const formatTokens = (tokens: number, t: ExtT) =>
	tokens > 0 ? t("settingsProviders.localDetails.tokens", { count: tokens.toLocaleString() }) : "";

export function LocalModelDetailsDialog({
	runtime,
	model,
	sizeBytes,
	contextWindow,
	running,
	onOpenChange,
}: {
	runtime: LocalRuntime;
	/** Opens the dialog when set. */
	model: string | undefined;
	sizeBytes: number;
	contextWindow: number;
	running: LocalModelsStatus["running"][number] | undefined;
	onOpenChange: (open: boolean) => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(settingsProvidersEn, settingsProvidersZhCN)(locale);
	const [details, setDetails] = useState<LocalModelDetails>();
	const [error, setError] = useState<string>();
	const isOllama = runtime === "ollama";

	useEffect(() => {
		if (!model) {
			return;
		}
		let cancelled = false;
		setDetails(undefined);
		setError(undefined);
		desktopClient
			.invoke<LocalModelDetails>("show_local_model", { runtime, model })
			.then((next) => {
				if (!cancelled) setDetails(next);
			})
			.catch((reason) => {
				if (!cancelled) {
					setError(reason instanceof Error ? reason.message : String(reason));
				}
			});
		return () => {
			cancelled = true;
		};
	}, [runtime, model]);

	const parameters = details?.parameters ?? {};
	const knownKeys = new Set([
		...SAMPLING_OPTIONS.map((option) => option.key),
		"stop",
		"num_ctx",
	]);
	const extraParameters = Object.entries(parameters).filter(
		([key]) => !knownKeys.has(key),
	);
	const supportsThinking = details?.capabilities.includes("thinking");

	return (
		<Dialog onOpenChange={onOpenChange} open={!!model}>
			<DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle className="font-mono text-base">{model}</DialogTitle>
					<DialogDescription>
						{te("settingsProviders.localDetails.description", { runtime: LOCAL_RUNTIMES[runtime].name })}
					</DialogDescription>
				</DialogHeader>

				{error ? (
					<p className="text-sm text-destructive" role="alert">
						{error}
					</p>
				) : !details ? (
					<div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
						<Loader2 className="size-4 animate-spin" />
						{te("settingsProviders.localDetails.reading")}
					</div>
				) : (
					<div className="flex flex-col gap-6">
						<Section title={te("settingsProviders.localDetails.sectionModel")}>
							<div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
								<Fact label={te("settingsProviders.localDetails.factArchitecture")} value={details.architecture} />
								<Fact label={te("settingsProviders.localDetails.factParameters")} value={details.parameterSize} />
								<Fact label={te("settingsProviders.localDetails.factQuantization")} value={details.quantization} />
								<Fact label={te("settingsProviders.localDetails.factSizeOnDisk")} value={formatGb(sizeBytes)} />
								<Fact
									label={te("settingsProviders.localDetails.factMaxContext")}
									value={formatTokens(details.contextLength, te)}
								/>
								{isOllama ? (
									<>
										<Fact
											label={te("settingsProviders.localDetails.factEmbeddingSize")}
											value={details.embeddingLength || ""}
										/>
										<Fact label={te("settingsProviders.localDetails.factLayers")} value={details.layers || ""} />
									</>
								) : null}
								<Fact label={te("settingsProviders.localDetails.factFormat")} value={details.format.toUpperCase()} />
							</div>
							{details.capabilities.length > 0 ? (
								<div className="flex flex-wrap gap-1.5">
									{details.capabilities.map((capability) => (
										<Badge key={capability} variant="muted">
											{CAPABILITY_LABEL_KEYS[capability] ? te(CAPABILITY_LABEL_KEYS[capability] as string) : capability}
										</Badge>
									))}
								</div>
							) : null}
						</Section>

						<Section title={te("settingsProviders.localDetails.sectionHowHoplineRuns")}>
							<div className="grid gap-3 sm:grid-cols-2">
								<ReadOnlyField
									hint={
										details.contextLength > 0
											? te("settingsProviders.localDetails.contextWindowHint", { count: details.contextLength.toLocaleString() })
											: undefined
									}
									label={te("settingsProviders.localDetails.contextWindow")}
									option={isOllama ? "num_ctx" : "context_length"}
									value={formatTokens(contextWindow, te)}
								/>
								{isOllama ? (
									<ReadOnlyField
										hint={te("settingsProviders.localDetails.keepLoadedHintOllama")}
										label={te("settingsProviders.localDetails.keepLoaded")}
										option="keep_alive"
										value={
											running?.expiresAtMs &&
											isPinnedLoaded(running.expiresAtMs)
												? te("settingsProviders.localDetails.untilUnloaded")
												: te("settingsProviders.localDetails.ollamaDefaultKeep")
										}
									/>
								) : (
									<ReadOnlyField
										hint={te("settingsProviders.localDetails.lmStudioKeepHint")}
										label={te("settingsProviders.localDetails.keepLoaded")}
										value={te("settingsProviders.localDetails.lmStudioKeepValue")}
									/>
								)}
								<ReadOnlyField
									label={te("settingsProviders.localDetails.thinking")}
									option={isOllama ? "think" : undefined}
									value={
										supportsThinking
											? te("settingsProviders.localDetails.thinkingFollows")
											: te("settingsProviders.localDetails.thinkingNotSupported")
									}
								/>
								{isOllama ? (
									<ReadOnlyField
										hint={te("settingsProviders.localDetails.responseTimeoutHint")}
										label={te("settingsProviders.localDetails.responseTimeout")}
										value={te("settingsProviders.localDetails.responseTimeoutValue")}
									/>
								) : null}
							</div>
						</Section>

						{isOllama ? null : (
							<Section title={te("settingsProviders.localDetails.sectionLoadSettings")}>
								{details.loadConfig ? (
									<div className="grid gap-3 sm:grid-cols-2">
										{Object.entries(LOAD_CONFIG_LABEL_KEYS).map(([key, labelKey]) => {
											const value = details.loadConfig?.[key];
											return value === undefined || value === "" ? null : (
												<ReadOnlyField
													key={key}
													label={te(labelKey)}
														option={key}
													value={formatConfigValue(value, te)}
												/>
											);
										})}
									</div>
								) : (
									<p className="text-sm text-muted-foreground">
										{te("settingsProviders.localDetails.loadSettingsEmpty")}
									</p>
								)}
								<p className="text-xs text-muted-foreground">
									{te("settingsProviders.localDetails.loadSettingsDefaultsNote")}
								</p>
							</Section>
						)}

						{isOllama ? (
							<>
								<Section title={te("settingsProviders.localDetails.sectionSampling")}>
									<div className="grid gap-3 sm:grid-cols-2">
										{SAMPLING_OPTIONS.map((option) => {
											const value = parameters[option.key]?.join(", ");
											return (
												<ReadOnlyField
													hint={value ? te("settingsProviders.localDetails.hintSetByModel") : te("settingsProviders.localDetails.hintOllamaDefault")}
													key={option.key}
													label={te(option.labelKey)}
															option={option.key}
													value={value ?? (option.fallbackKey ? te(option.fallbackKey) : option.fallback)}
												/>
											);
										})}
										{extraParameters.map(([key, values]) => (
											<ReadOnlyField
												hint={te("settingsProviders.localDetails.hintSetByModel")}
												key={key}
												label={key}
												value={values.join(", ")}
											/>
										))}
									</div>
									{parameters.stop?.length ? (
										<div className="flex flex-col gap-1">
											<span className="flex items-baseline justify-between text-xs text-foreground">
												{te("settingsProviders.localDetails.stopSequences")}
												<code className="text-[11px] text-muted-foreground">
													stop
												</code>
											</span>
											<div className="flex flex-wrap gap-1.5">
												{parameters.stop.map((stop) => (
													<code
														className="rounded border bg-muted/40 px-1.5 py-0.5 text-xs text-muted-foreground"
														key={stop}
													>
														{stop}
													</code>
												))}
											</div>
										</div>
									) : null}
								</Section>

								<Section title={te("settingsProviders.localDetails.sectionAdvanced")}>
									<div className="flex flex-col gap-2">
										{details.template ? (
											<TextBlock
												text={details.template}
												title={te("settingsProviders.localDetails.promptTemplate")}
											/>
										) : null}
										{details.system ? (
											<TextBlock text={details.system} title={te("settingsProviders.localDetails.systemPrompt")} />
										) : null}
										{details.modelfile ? (
											<TextBlock text={details.modelfile} title={te("settingsProviders.localDetails.modelfile")} />
										) : null}
										{details.license ? (
											<TextBlock text={details.license} title={te("settingsProviders.localDetails.license")} />
										) : null}
									</div>
									<p className="text-xs text-muted-foreground">
										{te("settingsProviders.localDetails.advancedNoteBefore")}{" "}
										<button
											className="text-primary underline-offset-4 hover:underline"
											onClick={() => void openExternalUrl(MODELFILE_DOCS_URL)}
											type="button"
										>
											{te("settingsProviders.localDetails.modelfile")}
										</button>{" "}
										{te("settingsProviders.localDetails.advancedNoteAfter")}
									</p>
								</Section>
							</>
						) : null}
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
}
