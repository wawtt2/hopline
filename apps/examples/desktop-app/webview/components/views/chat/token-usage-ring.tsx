"use client";

import { AgentContextUsage, type AgentContextUsageData } from "@hopline/ui";
import { Check, ChevronDown, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale } from "@/contexts/locale-context";
import { formatCostUsd } from "@/hooks/use-session-history";
import {
	formatManualContextWindowInput,
	MANUAL_CONTEXT_WINDOW_PRESETS,
	parseManualContextWindowInput,
} from "@/lib/context-window-overrides";
import { en, zhCN } from "@/lib/i18n-ext/chat-sessions";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { cn } from "@/lib/utils";

function ManualContextWindowEditor({
	manualContextWindow,
	onChange,
}: {
	manualContextWindow: number | undefined;
	onChange: (value: number | undefined) => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [draft, setDraft] = useState(() =>
		manualContextWindow
			? formatManualContextWindowInput(manualContextWindow)
			: "",
	);
	const [open, setOpen] = useState(false);
	const [highlightedIndex, setHighlightedIndex] = useState(-1);
	const inputRef = useRef<HTMLInputElement>(null);
	const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
	useEffect(() => {
		const next = manualContextWindow
			? formatManualContextWindowInput(manualContextWindow)
			: "";
		setDraft((current) => (current === next ? current : next));
	}, [manualContextWindow]);
	const query = draft.trim().toLowerCase();
	const filteredPresets = query
		? MANUAL_CONTEXT_WINDOW_PRESETS.filter(
				(preset) =>
					preset.label.toLowerCase().includes(query) ||
					String(preset.value).includes(query),
			)
		: MANUAL_CONTEXT_WINDOW_PRESETS;
	// The list is height-capped and scrollable, so arrow-key navigation must
	// bring the highlighted preset into view instead of leaving it hidden
	// below the fold.
	useEffect(() => {
		if (!open || highlightedIndex < 0) return;
		optionRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
	}, [highlightedIndex, open]);
	const committedDraft = () =>
		manualContextWindow
			? formatManualContextWindowInput(manualContextWindow)
			: "";
	const commit = () => {
		setOpen(false);
		const trimmed = draft.trim();
		if (!trimmed) {
			setDraft("");
			if (manualContextWindow !== undefined) onChange(undefined);
			return;
		}
		const parsed = parseManualContextWindowInput(trimmed);
		if (parsed === undefined) {
			// Invalid entry: revert instead of storing a bad value.
			setDraft(committedDraft());
			return;
		}
		setDraft(formatManualContextWindowInput(parsed));
		if (parsed !== manualContextWindow) onChange(parsed);
	};
	const selectPreset = (
		preset: (typeof MANUAL_CONTEXT_WINDOW_PRESETS)[number],
	) => {
		setDraft(preset.label);
		setOpen(false);
		setHighlightedIndex(-1);
		if (preset.value !== manualContextWindow) onChange(preset.value);
		inputRef.current?.focus();
	};
	return (
		<div className="border-t border-border/60 px-3 py-3">
			<label
				className="flex items-center gap-2 text-hopline-ui-sm text-hopline-ui-muted-foreground"
				htmlFor="manual-context-window"
			>
				{te("chatSessions.contextWindow.manualLabel")}
				{manualContextWindow ? (
					<span className="rounded bg-hopline-ui-muted px-1 text-[10px] leading-4 text-hopline-ui-muted-foreground">
						{te("chatSessions.contextWindow.manualBadge")}
					</span>
				) : null}
			</label>
			<div className="mt-2">
				<div className="flex items-center gap-2">
					<div className="relative min-w-0 flex-1">
						<input
							aria-activedescendant={
								open &&
								highlightedIndex >= 0 &&
								filteredPresets[highlightedIndex]
									? `manual-context-window-option-${filteredPresets[highlightedIndex].value}`
									: undefined
							}
							aria-controls="manual-context-window-listbox"
							aria-expanded={open}
							aria-haspopup="listbox"
							aria-label={te("chatSessions.contextWindow.manualLabel")}
							className="h-8 w-full rounded-md border border-input bg-background px-2 pr-8 text-sm tabular-nums"
							id="manual-context-window"
							onBlur={commit}
							onChange={(event) => {
								setDraft(event.target.value);
								setOpen(true);
								setHighlightedIndex(-1);
							}}
							onFocus={() => setOpen(true)}
							onKeyDown={(event) => {
								if (event.key === "ArrowDown") {
									event.preventDefault();
									setOpen(true);
									setHighlightedIndex((current) =>
										current < 0
											? 0
											: Math.min(current + 1, filteredPresets.length - 1),
									);
								} else if (event.key === "ArrowUp") {
									event.preventDefault();
									setOpen(true);
									setHighlightedIndex((current) =>
										current <= 0 ? filteredPresets.length - 1 : current - 1,
									);
								} else if (event.key === "Enter") {
									event.preventDefault();
									if (
										open &&
										highlightedIndex >= 0 &&
										filteredPresets[highlightedIndex]
									) {
										selectPreset(filteredPresets[highlightedIndex]);
									} else {
										commit();
										event.currentTarget.blur();
									}
								} else if (event.key === "Escape") {
									setOpen(false);
									setDraft(committedDraft());
								}
							}}
							placeholder={te("chatSessions.contextWindow.manualPlaceholder")}
							ref={inputRef}
							role="combobox"
							type="text"
							value={draft}
						/>
						<button
							aria-expanded={open}
							aria-label={te("chatSessions.contextWindow.manualPresets")}
							className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:bg-surface-hover hover:text-foreground"
							onClick={() => setOpen((current) => !current)}
							onMouseDown={(event) => event.preventDefault()}
							type="button"
						>
							<ChevronDown className="size-4" />
						</button>
					</div>
					{manualContextWindow ? (
						<Button
							className="h-8 shrink-0"
							onClick={() => {
								setDraft("");
								onChange(undefined);
							}}
							size="sm"
							type="button"
							variant="ghost"
						>
							{te("chatSessions.contextWindow.manualClear")}
						</Button>
					) : null}
				</div>
				{/* In-flow (not absolutely positioned below the input): this
				    popover opens above the composer, so a downward overlay
				    would spill past the trigger and off the bottom of the
				    window, hiding the lower presets. Growing the popover
				    instead lets Floating UI reposition it above the trigger. */}
				{open && filteredPresets.length > 0 ? (
					<div
						aria-label={te("chatSessions.contextWindow.manualPresets")}
						className="mt-1 max-h-56 overflow-auto rounded-md border border-border bg-popover p-1 shadow-md"
						id="manual-context-window-listbox"
						role="listbox"
					>
						{filteredPresets.map((preset, index) => (
							<div
								aria-selected={preset.value === manualContextWindow}
								className={cn(
									"flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm tabular-nums",
									index === highlightedIndex && "bg-surface-hover",
								)}
								id={`manual-context-window-option-${preset.value}`}
								key={preset.value}
								onMouseDown={(event) => {
									event.preventDefault();
									selectPreset(preset);
								}}
								onMouseEnter={() => setHighlightedIndex(index)}
								ref={(element) => {
									optionRefs.current[index] = element;
								}}
								role="option"
								tabIndex={-1}
							>
								{preset.value === manualContextWindow ? (
									<Check className="size-3.5 shrink-0" />
								) : (
									<span className="size-3.5 shrink-0" />
								)}
								<span className="font-medium">{preset.label}</span>
								<span className="ml-auto text-xs text-muted-foreground">
									{preset.value.toLocaleString()}
								</span>
							</div>
						))}
					</div>
				) : null}

				<p className="mt-2 text-xs leading-4 text-hopline-ui-muted-foreground">
					{te("chatSessions.contextWindow.manualHint")}
				</p>
			</div>
		</div>
	);
}

function RefreshContextWindowButton({ onRefresh }: { onRefresh: () => void }) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	return (
		<Button
			className="h-7 shrink-0"
			onClick={onRefresh}
			size="sm"
			type="button"
			variant="ghost"
		>
			<RefreshCw className="mr-1.5 size-3.5" />
			{te("chatSessions.contextWindow.refreshFromServer")}
		</Button>
	);
}

/** Native popover/tooltip, trigger styling, and cost formatting remain desktop-owned. */
export function TokenUsageRing({
	usage,
	manualContextWindow,
	hasAuthoritativeContextWindow,
	onManualContextWindowChange,
	onRefreshContextWindow,
}: {
	usage: AgentContextUsageData & { totalCost?: number };
	/** User-set window for this model, used only when the server reports none. */
	manualContextWindow?: number;
	/** True when the displayed window came from the catalog/endpoint, not the user. */
	hasAuthoritativeContextWindow: boolean;
	onManualContextWindowChange?: (value: number | undefined) => void;
	/** Re-reads the server/catalog limit instead of trusting the value
	    captured at first startup; a reported window then replaces any
	    manual value. */
	onRefreshContextWindow?: () => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	// AgentContextUsage renders nothing without a window, so the manual entry
	// point has to live here: an unknown window gets a "?" trigger instead of
	// a ring, and the editor is what makes auto-compaction possible at all.
	if (
		!hasAuthoritativeContextWindow &&
		(!usage.contextWindow || usage.contextWindow <= 0) &&
		onManualContextWindowChange
	) {
		return (
			<Popover>
				<Tooltip>
					<TooltipTrigger asChild>
						<PopoverTrigger asChild>
							<Button
								aria-label={te("chatSessions.contextWindow.unknownTitle")}
								className="size-9 shrink-0 p-0 text-muted-foreground data-[state=open]:bg-surface-hover opacity-65 hover:opacity-100"
								id="token-usage"
								size="icon-sm"
								type="button"
								variant="text"
							>
								<span aria-hidden="true" className="text-base font-medium">
									?
								</span>
							</Button>
						</PopoverTrigger>
					</TooltipTrigger>
					<TooltipContent side="top" sideOffset={6}>
						{te("chatSessions.contextWindow.unknownTitle")}
					</TooltipContent>
				</Tooltip>
				<PopoverContent
					align="start"
					className="w-80 p-0"
					id="token-usage-panel"
					side="top"
					sideOffset={8}
				>
					<div className="px-3 py-3">
						<p className="text-hopline-ui-sm font-medium text-hopline-ui-foreground">
							{te("chatSessions.contextWindow.unknownTitle")}
						</p>
						<p className="mt-1 text-xs leading-4 text-hopline-ui-muted-foreground">
							{te("chatSessions.contextWindow.unknownDescription")}
						</p>
					</div>
					<ManualContextWindowEditor
						manualContextWindow={manualContextWindow}
						onChange={onManualContextWindowChange}
					/>
					{onRefreshContextWindow ? (
						<div className="flex items-center gap-2 border-t border-border/60 px-3 py-2">
							<RefreshContextWindowButton onRefresh={onRefreshContextWindow} />
						</div>
					) : null}
				</PopoverContent>
			</Popover>
		);
	}
	return (
		<AgentContextUsage
			usage={usage}
			costLabel={formatCostUsd(usage.totalCost)}
			labels={{
				contextWindow: te("chatSessions.contextWindow.title"),
				inputTokens: te("chatSessions.contextWindow.inputTokens"),
				outputTokens: te("chatSessions.contextWindow.outputTokens"),
				cachedTokens: te("chatSessions.contextWindow.cachedTokens"),
				cost: te("chatSessions.contextWindow.cost"),
				triggerLabel: (used, window, percent) =>
					te("chatSessions.contextWindow.trigger", { used, window, percent }),
				hoverLabel: (used, window, percent) =>
					te("chatSessions.contextWindow.hover", { used, window, percent }),
			}}
		>
			{({ triggerLabel, hoverLabel, ring, details }) => (
				<Popover>
					<Tooltip>
						<TooltipTrigger asChild>
							<PopoverTrigger asChild>
								<Button
									aria-label={triggerLabel}
									className="size-9 shrink-0 p-0 text-muted-foreground data-[state=open]:bg-surface-hover opacity-65 hover:opacity-100"
									id="token-usage"
									size="icon-sm"
									type="button"
									variant="text"
								>
									{ring}
								</Button>
							</PopoverTrigger>
						</TooltipTrigger>
						<TooltipContent side="top" sideOffset={6}>
							{hoverLabel}
						</TooltipContent>
					</Tooltip>
					<PopoverContent
						align="start"
						className="w-80 p-0"
						id="token-usage-panel"
						side="top"
						sideOffset={8}
					>
						{details}
						{!hasAuthoritativeContextWindow && onManualContextWindowChange ? (
							<>
								<ManualContextWindowEditor
									manualContextWindow={manualContextWindow}
									onChange={onManualContextWindowChange}
								/>
								{onRefreshContextWindow ? (
									<div className="flex items-center gap-2 border-t border-border/60 px-3 py-2">
										<RefreshContextWindowButton
											onRefresh={onRefreshContextWindow}
										/>
									</div>
								) : null}
							</>
						) : hasAuthoritativeContextWindow ? (
							<div className="flex items-center gap-2 border-t border-border/60 px-3 py-2 text-xs text-hopline-ui-muted-foreground">
								<span className="flex-1">
									{te("chatSessions.contextWindow.authoritativeNote")}
								</span>
								{onRefreshContextWindow ? (
									<RefreshContextWindowButton
										onRefresh={onRefreshContextWindow}
									/>
								) : null}
							</div>
						) : null}
					</PopoverContent>
				</Popover>
			)}
		</AgentContextUsage>
	);
}
