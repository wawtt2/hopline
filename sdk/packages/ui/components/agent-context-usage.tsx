"use client";

import type { ReactNode } from "react";

/** Current request context metrics, not accumulated session token traffic. */
export interface AgentContextUsageData {
	tokensIn: number;
	tokensOut: number;
	cacheReadTokens: number;
	contextWindow?: number;
}

export interface AgentContextUsagePresentation {
	/** Accessible name for the host-owned trigger. */
	triggerLabel: string;
	/** Compact hover/focus label, e.g. "Context window: 12.5k / 512K (2%)". */
	hoverLabel: string;
	/** Decorative SVG; place inside the host's trigger without another wrapper. */
	ring: ReactNode;
	/** Popover body; the host owns the popover's positioning and interactions. */
	details: ReactNode;
}

/**
 * Host-supplied strings for the meter. The component itself stays
 * locale-agnostic: hosts pass localized labels (English is the default).
 * `triggerLabel`/`hoverLabel` receive the already-formatted used/window
 * values so hosts only translate the wording, not the number formatting.
 */
export interface AgentContextUsageLabels {
	contextWindow: string;
	inputTokens: string;
	outputTokens: string;
	cachedTokens: string;
	cost: string;
	triggerLabel: (used: string, window: string, percent: number) => string;
	hoverLabel: (used: string, window: string, percent: number) => string;
}

export const defaultAgentContextUsageLabels: AgentContextUsageLabels = {
	contextWindow: "Context window",
	inputTokens: "Input tokens",
	outputTokens: "Output tokens",
	cachedTokens: "Cached tokens",
	cost: "Cost",
	triggerLabel: (used, window, percent) =>
		`Context window: ${used} of ${window} tokens used (${percent}%)`,
	hoverLabel: (used, window, percent) =>
		`Context window: ${used} / ${window} (${percent}%)`,
};

export interface AgentContextUsageProps {
	usage: AgentContextUsageData;
	/** Optional host-formatted session cost, separate from current context usage. */
	costLabel?: ReactNode;
	/** Partial overrides over {@link defaultAgentContextUsageLabels}. */
	labels?: Partial<AgentContextUsageLabels>;
	children: (presentation: AgentContextUsagePresentation) => ReactNode;
}

/**
 * Desktop's context meter and details, composed into host-owned controls.
 * Produces no wrapper or trigger when the context window is unknown, but
 * still renders an empty (0%) ring before the first request so the model's
 * total capacity stays visible instead of disappearing until tokens arrive.
 */
export function AgentContextUsage({
	usage,
	costLabel,
	labels,
	children,
}: AgentContextUsageProps) {
	const resolvedLabels: AgentContextUsageLabels = {
		...defaultAgentContextUsageLabels,
		...labels,
	};
	const contextWindow = usage.contextWindow;
	// The ring measures the prompt the server last received, i.e. the
	// provider-reported input count alone (cache reads/writes are part
	// of it). Output tokens are not part of the request that produced
	// them — they only become input on the next request — so adding
	// them inflated the percentage past what the server saw and made
	// the ring disagree with the auto-compaction trigger, which also
	// keys off input tokens against this same denominator.
	const totalTokens = Math.max(usage.tokensIn, 0);
	if (!contextWindow || contextWindow <= 0) {
		return null;
	}

	const ratio = Math.min(
		Math.max(totalTokens / Math.max(contextWindow, 1), 0),
		1,
	);
	const percent = Math.round(ratio * 100);
	const ringColorClass =
		ratio >= 0.75
			? "stroke-hopline-ui-error-text"
			: ratio >= 0.5
				? "stroke-hopline-ui-warning-text"
				: "stroke-hopline-ui-primary";
	const contextUsageLabel = `${formatCompactTokens(totalTokens)} / ${formatCompactTokens(contextWindow)} (${percent}%)`;
	const cachedTokens = Math.min(usage.cacheReadTokens, usage.tokensIn);
	const uncachedInputTokens = Math.max(usage.tokensIn - cachedTokens, 0);
	const segmentScale =
		totalTokens > contextWindow ? contextWindow / totalTokens : 1;
	const segmentWidth = (tokens: number) =>
		`${(tokens / contextWindow) * segmentScale * 100}%`;
	// Doubled from the original 22px viewBox / 8.5 radius; rendered at 24px
	// so the ring reads clearly next to the composer controls without
	// dominating them.
	const radius = 17;
	const circumference = 2 * Math.PI * radius;

	return children({
		triggerLabel: resolvedLabels.triggerLabel(
			totalTokens.toLocaleString(),
			contextWindow.toLocaleString(),
			percent,
		),
		hoverLabel: resolvedLabels.hoverLabel(
			formatCompactTokens(totalTokens),
			formatCompactTokens(contextWindow),
			percent,
		),
		ring: (
			<svg
				aria-hidden="true"
				className="-rotate-90 size-6"
				height="44"
				viewBox="0 0 44 44"
				width="44"
			>
				<circle
					className="stroke-hopline-ui-muted-foreground/20"
					cx="22"
					cy="22"
					fill="none"
					r={radius}
					strokeWidth="8"
				/>
				<circle
					className={ringColorClass}
					cx="22"
					cy="22"
					fill="none"
					r={radius}
					strokeDasharray={circumference}
					strokeDashoffset={circumference * (1 - ratio)}
					strokeLinecap="round"
					strokeWidth="8"
				/>
			</svg>
		),
		details: (
			<div className="px-3 py-3">
				<div className="flex items-center justify-between gap-4 text-hopline-ui-sm">
					<span className="text-hopline-ui-muted-foreground">{resolvedLabels.contextWindow}</span>
					<span className="font-hopline-ui-mono text-hopline-ui-sm text-hopline-ui-foreground">
						{contextUsageLabel}
					</span>
				</div>
				<div className="mt-2 flex h-1 overflow-hidden rounded-full bg-hopline-ui-muted">
					<div
						aria-hidden="true"
						className="h-full shrink-0 bg-hopline-ui-primary transition-[width] duration-120"
						data-token-kind="uncached-input"
						style={{ width: segmentWidth(uncachedInputTokens) }}
					/>
					<div
						aria-hidden="true"
						className="h-full shrink-0 bg-hopline-ui-primary/60 transition-[background,width] duration-120"
						data-token-kind="cached-input"
						style={{
							backgroundImage:
								"linear-gradient(to right, var(--primary), color-mix(in srgb, var(--primary) 60%, transparent))",
							width: segmentWidth(cachedTokens),
						}}
					/>
					<div
						aria-hidden="true"
						className="h-full shrink-0 bg-blue-500 transition-[background,width] duration-120"
						data-token-kind="output"
						style={{
							backgroundImage:
								"linear-gradient(to right, color-mix(in srgb, var(--primary) 60%, transparent), var(--color-blue-500))",
							width: segmentWidth(usage.tokensOut),
						}}
					/>
				</div>
				<div className="mt-3 space-y-2 text-hopline-ui-sm">
					<div className="flex items-center justify-between gap-4">
						<span className="text-hopline-ui-muted-foreground">{resolvedLabels.inputTokens}</span>
						<span className="font-hopline-ui-mono text-hopline-ui-foreground">
							{usage.tokensIn.toLocaleString()}
						</span>
					</div>
					<div className="flex items-center justify-between gap-4">
						<span className="text-hopline-ui-muted-foreground">
							{resolvedLabels.outputTokens}
						</span>
						<span className="font-hopline-ui-mono text-hopline-ui-foreground">
							{usage.tokensOut.toLocaleString()}
						</span>
					</div>
					<div className="flex items-center justify-between gap-4">
						<span className="text-hopline-ui-muted-foreground">
							{resolvedLabels.cachedTokens}
						</span>
						<span className="font-hopline-ui-mono text-hopline-ui-foreground">
							{usage.cacheReadTokens.toLocaleString()}
						</span>
					</div>
					{costLabel || costLabel === 0 ? (
						<div className="flex items-center justify-between gap-4">
							<span className="text-hopline-ui-muted-foreground">{resolvedLabels.cost}</span>
							<span className="font-hopline-ui-mono text-hopline-ui-foreground">
								{costLabel}
							</span>
						</div>
					) : null}
				</div>
			</div>
		),
	});
}

function formatCompactTokens(value: number): string {
	if (value >= 1_000_000) {
		return `${(value / 1_000_000).toFixed(1)}M`;
	}
	if (value >= 1_000) {
		return `${formatCompactUnit(value / 1_000)}k`;
	}
	return value.toLocaleString();
}

function formatCompactUnit(value: number): string {
	return value.toFixed(1).replace(/\.0$/, "");
}
