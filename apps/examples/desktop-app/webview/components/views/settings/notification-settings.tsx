import { Switch } from "@hopline/ui";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/contexts/locale-context";
import {
	DESKTOP_NOTIFICATION_EVENT_TYPES,
	type DesktopNotificationEventType,
	type DesktopNotificationPermission,
	type DesktopNotificationSettings,
	getDesktopNotificationPermission,
	readDesktopNotificationSettings,
	requestDesktopNotificationPermission,
	writeDesktopNotificationSettings,
} from "@/lib/desktop-notifications";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";

const EVENT_COPY_KEYS: Record<
	DesktopNotificationEventType,
	{ label: string; description: string }
> = {
	taskCompletion: {
		label: "settingsCore.taskCompletionLabel",
		description: "settingsCore.taskCompletionDescription",
	},
	approvalNeeded: {
		label: "settingsCore.approvalNeededLabel",
		description: "settingsCore.approvalNeededDescription",
	},
	questionAsked: {
		label: "settingsCore.questionAskedLabel",
		description: "settingsCore.questionAskedDescription",
	},
	sessionError: {
		label: "settingsCore.sessionErrorLabel",
		description: "settingsCore.sessionErrorDescription",
	},
};

export function NotificationSettings() {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [settings, setSettings] = useState<DesktopNotificationSettings>(
		readDesktopNotificationSettings,
	);
	const [permission, setPermission] =
		useState<DesktopNotificationPermission | null>(null);
	const [requestingPermission, setRequestingPermission] = useState(false);

	useEffect(() => {
		let cancelled = false;
		void getDesktopNotificationPermission().then((nextPermission) => {
			if (!cancelled) setPermission(nextPermission);
		});
		return () => {
			cancelled = true;
		};
	}, []);

	const requestPermission = useCallback(async () => {
		setRequestingPermission(true);
		try {
			setPermission(await requestDesktopNotificationPermission());
		} finally {
			setRequestingPermission(false);
		}
	}, []);

	const updatePreference = (
		eventType: DesktopNotificationEventType,
		field: "enabled" | "sound",
		value: boolean,
	) => {
		setSettings((current) => {
			const next = writeDesktopNotificationSettings({
				...current,
				[eventType]: { ...current[eventType], [field]: value },
			});
			return next;
		});
		if (value && permission !== "granted") {
			void requestPermission();
		}
	};

	const permissionControl =
		permission === "granted" ? (
			<span className="shrink-0 text-xs font-medium text-muted-foreground">
				{te("settingsCore.allowedBySystem")}
			</span>
		) : permission === "unsupported" ? null : permission === null ? (
			<span className="shrink-0 text-xs text-muted-foreground">
				{te("settingsCore.checking")}
			</span>
		) : (
			<Button
				disabled={requestingPermission}
				onClick={() => void requestPermission()}
				size="sm"
				type="button"
				variant="outline"
			>
				{permission === "denied"
					? te("settingsCore.checkPermission")
					: te("settingsCore.allowNotifications")}
			</Button>
		);

	// One settings section: a top-level header row like the other General
	// settings, with the per-event matrix nested in a card so its rows read
	// as children of "Desktop notifications" rather than as siblings of
	// top-level settings like Dark mode.
	return (
		<div className="border-b py-4">
			<div className="flex items-center justify-between gap-5 max-[720px]:flex-col max-[720px]:items-stretch">
				<div className="flex flex-col gap-1">
					<p className="text-base font-semibold text-foreground">
						{te("settingsCore.desktopNotifications")}
					</p>
					<p className="text-sm text-muted-foreground">
						{te("settingsCore.desktopNotificationsDescription")}
					</p>
					{permission === "denied" ? (
						<p className="mt-1 text-xs text-destructive">
							{te("settingsCore.notificationsBlocked")}
						</p>
					) : null}
				</div>
				{permissionControl}
			</div>
			<div className="mt-4 rounded-lg border bg-card px-4">
				<div className="grid grid-cols-[minmax(0,1fr)_5rem_4rem] items-center gap-3 border-b py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
					<span>{te("settingsCore.eventColumn")}</span>
					<span className="text-center">{te("settingsCore.notifyColumn")}</span>
					<span className="text-center">{te("settingsCore.soundColumn")}</span>
				</div>
				{DESKTOP_NOTIFICATION_EVENT_TYPES.map((eventType) => {
					const copyKeys = EVENT_COPY_KEYS[eventType];
					const copy = {
						label: te(copyKeys.label),
						description: te(copyKeys.description),
					};
					const preference = settings[eventType];
					return (
						<div
							className="grid grid-cols-[minmax(0,1fr)_5rem_4rem] items-center gap-3 border-b py-3 last:border-b-0"
							key={eventType}
						>
							<div className="min-w-0">
								<p className="text-sm font-medium text-foreground">
									{copy.label}
								</p>
								<p className="text-xs text-muted-foreground">
									{copy.description}
								</p>
							</div>
							<div className="flex justify-center">
								<Switch
									aria-label={`${copy.label} ${te("settingsCore.notificationsSuffix")}`}
									checked={preference.enabled}
									onCheckedChange={(checked) =>
										updatePreference(eventType, "enabled", checked)
									}
								/>
							</div>
							<div className="flex justify-center">
								<Switch
									aria-label={`${copy.label} ${te("settingsCore.soundSuffix")}`}
									checked={preference.sound}
									disabled={!preference.enabled}
									onCheckedChange={(checked) =>
										updatePreference(eventType, "sound", checked)
									}
								/>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
