"use client";

import { Kbd, KbdGroup } from "@hopline/ui";
import { Keyboard } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/contexts/locale-context";
import { desktopClient } from "@/lib/desktop-client";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import {
	acceleratorFromEvent,
	acceleratorKeys,
	canonicalAccelerator,
	DEFAULT_QUIT_HOLD_MS,
	defaultKeybindings,
	isMacPlatform,
	KEYBINDING_DEFINITIONS,
	type KeybindingActionId,
	type KeybindingEntry,
	type ResolvedKeybindings,
	saveKeybindings,
	suspendShortcuts,
	useKeybindings,
} from "@/lib/keybindings";
import { cn } from "@/lib/utils";
import { PageFrame, PageHeader } from "../page-layout";

function ShortcutRecorder({
	value,
	onChange,
}: {
	value: string;
	onChange: (key: string) => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [recording, setRecording] = useState(false);
	const [invalidShortcut, setInvalidShortcut] = useState(false);
	const modifierHint = isMacPlatform()
		? te("settingsCore.modifierHintMac")
		: te("settingsCore.modifierHintOther");

	useEffect(() => {
		if (!recording) return;
		// The keys being recorded must not run their current action meanwhile:
		// holding the quit keys to re-record them would otherwise quit the app.
		const release = suspendShortcuts();
		const onKeyDown = (event: KeyboardEvent) => {
			event.preventDefault();
			event.stopImmediatePropagation();
			if (event.key === "Escape") {
				setRecording(false);
				return;
			}
			if (event.key === "Backspace" || event.key === "Delete") {
				onChange("");
				setRecording(false);
				return;
			}
			const accelerator = acceleratorFromEvent(event);
			if (!accelerator) {
				setInvalidShortcut(true);
				return;
			}
			onChange(accelerator);
			setRecording(false);
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => {
			window.removeEventListener("keydown", onKeyDown, true);
			release();
		};
	}, [onChange, recording]);

	return (
		<Button
			className={cn("min-w-32", recording && "ring-2 ring-primary")}
			onBlur={() => setRecording(false)}
			onClick={() => {
				setInvalidShortcut(false);
				setRecording((current) => !current);
			}}
			size="sm"
			title={te("settingsCore.recorderTitle", { modifierHint })}
			type="button"
			variant="outline"
		>
			{recording ? (
				invalidShortcut ? (
					te("settingsCore.useModifierOrFunction", { modifierHint })
				) : (
					te("settingsCore.pressShortcut")
				)
			) : value ? (
				<KbdGroup>
					{acceleratorKeys(value).map((part) => (
						<Kbd key={part}>{part}</Kbd>
					))}
				</KbdGroup>
			) : (
				te("settingsCore.unbound")
			)}
		</Button>
	);
}

export function KeybindingsContent() {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const stored = useKeybindings();
	const [draft, setDraft] = useState<ResolvedKeybindings>(stored);
	const [error, setError] = useState<string | null>(null);
	// Every save is broadcast back as `stored`; while any save is still in
	// flight those broadcasts may predate the current draft, so they are
	// ignored rather than rolling newer edits back.
	const pendingSaves = useRef(0);

	// Follow external changes (file edits, other windows).
	useEffect(() => {
		if (pendingSaves.current === 0) setDraft(stored);
	}, [stored]);

	const persist = (next: ResolvedKeybindings) => {
		setDraft(next);
		setError(null);
		pendingSaves.current += 1;
		void saveKeybindings(next)
			.catch((cause) =>
				setError(cause instanceof Error ? cause.message : String(cause)),
			)
			.finally(() => {
				pendingSaves.current -= 1;
			});
	};

	const update = (id: KeybindingActionId, patch: Partial<KeybindingEntry>) =>
		persist({ ...draft, [id]: { ...draft[id], ...patch } });

	const conflicts = (id: KeybindingActionId) => {
		// Compare platform-resolved shortcuts so "Cmd+N" clashes with "Mod+N".
		const key = canonicalAccelerator(draft[id].key);
		if (!key) return null;
		const conflicting = KEYBINDING_DEFINITIONS.find(
			(other) =>
				other.id !== id && canonicalAccelerator(draft[other.id].key) === key,
		);
		return conflicting ? te(conflicting.labelKey) : null;
	};

	return (
		<PageFrame>
			<PageHeader
				actions={
					<div className="flex gap-2">
						<Button
							onClick={() =>
								void desktopClient
									.invoke("open_keybindings_file")
									.catch(() => {})
							}
							type="button"
							variant="outline"
						>
							{te("settingsCore.openKeybindingsFile")}
						</Button>
						<Button
							onClick={() => persist(defaultKeybindings())}
							type="button"
							variant="outline"
						>
							{te("settingsCore.resetToDefaults")}
						</Button>
					</div>
				}
				description={te("settingsCore.keybindingsDescription")}
				icon={Keyboard}
				title={te("settingsCore.keybindingsTitle")}
			/>
			{error ? (
				<p className="mb-4 text-sm text-destructive">
					{te("settingsCore.keybindingsSaveFailed", { error })}
				</p>
			) : null}
			<div className="divide-y rounded-lg border">
				{KEYBINDING_DEFINITIONS.map((definition) => {
					const entry = draft[definition.id];
					const conflict = conflicts(definition.id);
					return (
						<div
							className="flex items-center justify-between gap-6 px-4 py-3"
							key={definition.id}
						>
							<div className="min-w-0">
								<p className="text-sm font-medium">{te(definition.labelKey)}</p>
								<p className="text-xs text-muted-foreground">
									{te(definition.descriptionKey)}
								</p>
								{conflict ? (
									<p className="mt-1 text-xs text-destructive">
										{te("settingsCore.alsoAssignedTo", { conflict })}
									</p>
								) : null}
							</div>
							<div className="flex shrink-0 items-center gap-3">
								{definition.supportsHold && entry.key ? (
									<label
										className="flex items-center gap-2 text-xs text-muted-foreground"
										htmlFor={`keybinding-hold-${definition.id}`}
									>
										{te("settingsCore.holdSecondsLabel")}
										<Input
											aria-label={`${te(definition.labelKey)} ${te("settingsCore.holdTimeSeconds")}`}
											id={`keybinding-hold-${definition.id}`}
											className="h-8 w-16"
											min={0}
											max={5}
											onChange={(event) => {
												const seconds = Number(event.target.value);
												if (!Number.isFinite(seconds)) return;
												update(definition.id, {
													holdMs: Math.round(
														Math.min(5, Math.max(0, seconds)) * 1000,
													),
												});
											}}
											step={0.1}
											type="number"
											value={(entry.holdMs ?? 0) / 1000}
										/>
									</label>
								) : null}
								<ShortcutRecorder
									onChange={(key) =>
										update(definition.id, {
											key,
											...(definition.supportsHold && !entry.holdMs
												? { holdMs: DEFAULT_QUIT_HOLD_MS }
												: {}),
										})
									}
									value={entry.key}
								/>
							</div>
						</div>
					);
				})}
			</div>
		</PageFrame>
	);
}
