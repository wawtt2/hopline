"use client";

import { Store } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/contexts/locale-context";
import { useFeatureFlags } from "@/hooks/use-feature-flags";
import { fetchComposioStatus } from "@/lib/composio";
import { desktopClient } from "@/lib/desktop-client";
import { en, zhCN } from "@/lib/i18n-ext/schedules-customize";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { cn } from "@/lib/utils";
import { PageFrame, PageHeader } from "../page-layout";
import { ComposioConnectorsView } from "./composio-connectors-view";
import {
	CustomizationSectionView,
	invalidateExtensionInventoryCache,
	type CustomizationSection,
} from "./extensions-view";
import { McpServersContent } from "./mcp-view";

/**
 * Unified Customize hub: the installed inventory of everything that extends
 * Hopline — skills, MCP servers, plugins, rules, hooks, and tools — as sub-tabs
 * with live counts. Browsing happens on the dedicated Marketplace page,
 * reached from the sidebar or the header button here.
 */

type CustomizeTab =
	| "skills"
	| "mcp"
	| "integrations"
	| "plugins"
	| "rules"
	| "hooks"
	| "tools";

const CUSTOMIZE_TABS: { id: CustomizeTab; labelKey: string }[] = [
	{ id: "integrations", labelKey: "customize.tab.integrations" },
	{ id: "tools", labelKey: "customize.tab.tools" },
	{ id: "plugins", labelKey: "customize.tab.plugins" },
	{ id: "skills", labelKey: "customize.tab.skills" },
	{ id: "rules", labelKey: "customize.tab.rules" },
	{ id: "mcp", labelKey: "customize.tab.mcp" },
	{ id: "hooks", labelKey: "customize.tab.hooks" },
];

/**
 * Stable, locale-independent identity for each sub-view. `CustomizationSectionView`
 * compares `section` against English literals ("Tools", "Skills", ...), so never
 * pass a translated label here — in Chinese `te("customize.tab.tools")` is
 * "工具", which matches no branch and renders an empty pane.
 */
const CUSTOMIZE_SECTION: Partial<Record<CustomizeTab, CustomizationSection>> = {
	skills: "Skills",
	plugins: "Plugins",
	rules: "Rules",
	hooks: "Hooks",
	tools: "Tools",
};

type TabCounts = Partial<Record<CustomizeTab, number>>;

type HubInventoryResponse = {
	plugins?: unknown[];
	skills?: unknown[];
	workflows?: unknown[];
	rules?: unknown[];
	hooks?: unknown[];
	tools?: unknown[];
	mcp?: { servers?: unknown[] };
};

function asCount(value: unknown): number {
	return Array.isArray(value) ? value.length : 0;
}

export function CustomizeView({
	onOpenModelProviders,
	onOpenMarketplace,
}: {
	onOpenMarketplace?: (filter?: "connector") => void;
	onOpenModelProviders?: () => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	// Connectors is the first tab; when the account cannot use them the tab
	// explains why and offers sign-in. The removed Hopline provider stage drops it.
	const connectorsRemoved = !useFeatureFlags().capabilities.canUseConnectors;
	const [chosenTab, setTab] = useState<CustomizeTab>("integrations");
	const tab =
		connectorsRemoved && chosenTab === "integrations" ? "tools" : chosenTab;
	const tabs = connectorsRemoved
		? CUSTOMIZE_TABS.filter(({ id }) => id !== "integrations")
		: CUSTOMIZE_TABS;
	const [counts, setCounts] = useState<TabCounts>({});

	const refreshCounts = useCallback(async () => {
		const [inventory, composioStatus] = await Promise.all([
			desktopClient
				.invoke<HubInventoryResponse>("list_user_instruction_configs")
				.catch(() => null),
			fetchComposioStatus().catch(() => null),
		]);
		const connectedIntegrations = composioStatus?.configured
			? composioStatus.integrations.filter(
					(integration) => integration.status === "connected",
				).length
			: undefined;
		if (!inventory) {
			if (connectedIntegrations !== undefined) {
				setCounts((previous) => ({
					...previous,
					integrations: connectedIntegrations,
				}));
			}
			return;
		}
		setCounts({
			skills: asCount(inventory.skills) + asCount(inventory.workflows),
			mcp: asCount(inventory.mcp?.servers),
			integrations: connectedIntegrations,
			plugins: asCount(inventory.plugins),
			rules: asCount(inventory.rules),
			hooks: asCount(inventory.hooks),
			tools: asCount(inventory.tools),
		});
	}, []);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			void refreshCounts();
		}, 0);
		return () => window.clearTimeout(timeoutId);
	}, [refreshCounts]);

	useEffect(
		() =>
			desktopClient.subscribe("settings.changed", () => {
				invalidateExtensionInventoryCache();
				void refreshCounts();
			}),
		[refreshCounts],
	);

	const handleInventoryChanged = useCallback(() => {
		void refreshCounts();
	}, [refreshCounts]);

	return (
		<PageFrame>
			<PageHeader
				actions={
					onOpenMarketplace ? (
						<Button
							onClick={() => onOpenMarketplace()}
							size="sm"
							type="button"
							variant="outline"
						>
							<Store className="size-4" />
							{te("customize.marketplace")}
						</Button>
					) : undefined
				}
				description={te("customize.description")}
				title={te("customize.title")}
			/>

			<div className="mb-6 flex items-center gap-0 border-b border-border">
				{tabs.map((customizeTab) => {
					const count = counts[customizeTab.id];
					const active = tab === customizeTab.id;
					return (
						<Button
							aria-current={active ? "page" : undefined}
							className={cn(
								"relative rounded-none px-4 py-2.5 text-sm font-medium transition-colors",
								active
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground",
							)}
							key={customizeTab.id}
							onClick={() => setTab(customizeTab.id)}
							type="button"
							variant="ghost"
						>
							{te(customizeTab.labelKey)}
							{customizeTab.id === "integrations" ? (
								<Badge>{te("customize.beta")}</Badge>
							) : null}
							{typeof count === "number" ? (
								<span
									className={cn(
										"text-xs tabular-nums",
										active
											? "text-muted-foreground"
											: "text-muted-foreground/70",
									)}
								>
									{count}
								</span>
							) : null}
							{active ? (
								<span className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" />
							) : null}
						</Button>
					);
				})}
			</div>

			{tab === "skills" ? (
				<CustomizationSectionView
					catalogPrimitive="skill"
					chrome="embedded"
					marketplaceVariant="installed"
					onInventoryChanged={handleInventoryChanged}
					section={CUSTOMIZE_SECTION.skills}
				/>
			) : tab === "mcp" ? (
				<McpServersContent
					chrome="embedded"
					marketplaceVariant="installed"
					onInventoryChanged={handleInventoryChanged}
				/>
			) : tab === "integrations" ? (
				<ComposioConnectorsView
					appendOnScroll
					onChanged={handleInventoryChanged}
					variant="installed"
				/>
			) : tab === "plugins" ? (
				<CustomizationSectionView
					catalogPrimitive="plugin"
					chrome="embedded"
					marketplaceVariant="installed"
					onInventoryChanged={handleInventoryChanged}
					section={CUSTOMIZE_SECTION.plugins}
				/>
			) : tab === "rules" ? (
				<CustomizationSectionView
					chrome="embedded"
					onInventoryChanged={handleInventoryChanged}
					section={CUSTOMIZE_SECTION.rules}
				/>
			) : tab === "hooks" ? (
				<CustomizationSectionView
					chrome="embedded"
					onInventoryChanged={handleInventoryChanged}
					section={CUSTOMIZE_SECTION.hooks}
				/>
			) : (
				<CustomizationSectionView
					chrome="embedded"
					onInventoryChanged={handleInventoryChanged}
					section={CUSTOMIZE_SECTION.tools}
					onOpenModelProviders={onOpenModelProviders}
				/>
			)}
		</PageFrame>
	);
}
