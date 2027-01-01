"use client";

import type {
	HoplineAccountBalance,
	HoplineAccountOrganization,
	HoplineAccountOrganizationBalance,
	HoplineAccountOrganizationUsageTransaction,
	HoplineAccountPaymentTransaction,
	HoplineAccountUsageTransaction,
	HoplineAccountUser,
	UserCurrentPlan,
} from "@hopline/core";
import {
	HOPLINE_CREDIT_PURCHASES_ENDED,
	getHoplineEnvironmentConfig,
	resolveHoplineAppUrl,
} from "@hopline/shared/browser";
import {
	AlertCircle,
	Building,
	CreditCard,
	ExternalLink,
	Loader2,
	LogIn,
	LogOut,
	Plus,
	Receipt,
	RefreshCw,
	ShieldCheck,
	Sparkles,
	User,
	UserCircleIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "@/contexts/account-context";
import { useLocale } from "@/contexts/locale-context";
import { useHoplineSignIn } from "@/hooks/use-hopline-sign-in";
import { useFeatureFlags } from "@/hooks/use-feature-flags";
import { useOAuthUserCode } from "@/hooks/use-oauth-user-code";
import { isHoplineAccountNotAuthenticatedResult } from "@/lib/hopline-account-state";
import { desktopClient, openExternalUrl } from "@/lib/desktop-client";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import type { Locale } from "@/lib/locale";
import { buildModelPickerData } from "@/lib/featured-models";
import {
	invalidateProviderCatalogCache,
	loadProviderModels,
} from "@/lib/provider-model-catalog";
import { cn } from "@/lib/utils";
import { PageFrame, PageHeader } from "../page-layout";
import { InUseBadge } from "./in-use-badge";

const DASHBOARD_URL = "https://app.cline.bot/dashboard";
const USAGE_DASHBOARD_URL = "https://app.cline.bot/dashboard/usage";
const USER_CREDITS_URL =
	"https://app.cline.bot/dashboard/account?tab=credits&redirect=true";
const ORGANIZATION_CREDITS_URL =
	"https://app.cline.bot/dashboard/organization?tab=credits&redirect=true";
const CREATE_ORGANIZATION_URL = "https://app.cline.bot/onboarding?step=1";
const CREATE_ACCOUNT_URL = "https://app.cline.bot";
const CLINE_PASS_URL =
	"https://app.cline.bot/dashboard/subscription?personal=true";

function normalizeAccountViewError(
	error: unknown,
	locale: Locale = "en",
): Error {
	const message = error instanceof Error ? error.message : String(error);
	if (message.includes("unsupported desktop command: hopline_account")) {
		return new Error(
			createExtTranslate(en, zhCN)(locale)("settingsCore.staleSidecar"),
		);
	}
	return error instanceof Error ? error : new Error(message);
}

function isAccountAuthError(message: string): boolean {
	// Only definitive signed-out signals belong here: matching broader
	// substrings like "auth token" or "unauthorized" turns transient refresh
	// failures and org-permission errors into a sign-in card with no retry.
	const normalized = message.toLowerCase();
	return (
		normalized.includes("no hopline account auth token found") ||
		normalized.includes("requires re-authentication") ||
		normalized.includes("failed with status 401")
	);
}

// ---------------------------------------------------------------------------
// Data fetching helpers via sidecar command
// ---------------------------------------------------------------------------

async function fetchAccountUser(): Promise<HoplineAccountUser> {
	return await desktopClient.invoke<HoplineAccountUser>("hopline_account", {
		action: "hoplineAccount",
		operation: "fetchMe",
	});
}

async function fetchAccountBalance(): Promise<HoplineAccountBalance> {
	return await desktopClient.invoke<HoplineAccountBalance>("hopline_account", {
		action: "hoplineAccount",
		operation: "fetchBalance",
	});
}

async function fetchAccountOrganizations(): Promise<
	HoplineAccountOrganization[]
> {
	return await desktopClient.invoke<HoplineAccountOrganization[]>(
		"hopline_account",
		{
			action: "hoplineAccount",
			operation: "fetchUserOrganizations",
		},
	);
}

async function fetchOrganizationBalance(
	organizationId: string,
): Promise<HoplineAccountOrganizationBalance> {
	return await desktopClient.invoke<HoplineAccountOrganizationBalance>(
		"hopline_account",
		{
			action: "hoplineAccount",
			operation: "fetchOrganizationBalance",
			organizationId,
		},
	);
}

async function fetchUsageTransactions(): Promise<
	HoplineAccountUsageTransaction[]
> {
	return await desktopClient.invoke<HoplineAccountUsageTransaction[]>(
		"hopline_account",
		{
			action: "hoplineAccount",
			operation: "fetchUsageTransactions",
		},
	);
}

async function fetchOrganizationUsageTransactions(
	organizationId: string,
	memberId?: string,
): Promise<HoplineAccountOrganizationUsageTransaction[]> {
	return await desktopClient.invoke<
		HoplineAccountOrganizationUsageTransaction[]
	>("hopline_account", {
		action: "hoplineAccount",
		operation: "fetchOrganizationUsageTransactions",
		organizationId,
		...(memberId?.trim() ? { memberId: memberId.trim() } : {}),
	});
}

async function fetchPaymentTransactions(): Promise<
	HoplineAccountPaymentTransaction[]
> {
	return await desktopClient.invoke<HoplineAccountPaymentTransaction[]>(
		"hopline_account",
		{
			action: "hoplineAccount",
			operation: "fetchPaymentTransactions",
		},
	);
}

/** The models a ClinePass subscription includes, or null without one. */
async function fetchClinePassModels(): Promise<string[] | null> {
	const plan = await desktopClient.invoke<UserCurrentPlan | undefined>(
		"hopline_account",
		{ action: "hoplineAccount", operation: "fetchCurrentUserPlan" },
	);
	const entitlements = plan?.plan?.entitlements as
		| { hopline_pass?: { enabled?: boolean } }
		| undefined;
	if (!entitlements?.hopline_pass?.enabled) {
		return null;
	}
	const models = await loadProviderModels("cline-pass").catch(() => []);
	return buildModelPickerData("cline-pass", models)
		.options.filter((option) => option.section === "subscribed")
		.map((option) => option.label.replace(/^cline-pass\//, ""));
}

async function switchActiveAccount(
	organizationId: string | null,
): Promise<void> {
	await desktopClient.invoke("hopline_account", {
		action: "hoplineAccount",
		operation: "switchAccount",
		organizationId,
	});
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AccountView() {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const { canSignUp, canPurchase } = useFeatureFlags().capabilities;
	const [activeTab, setActiveTab] = useState<"overview" | "usage" | "billing">(
		"overview",
	);
	const { refreshAccount } = useAccount();

	// Overview data
	const [user, setUser] = useState<HoplineAccountUser | null>(null);
	const privacySettingsUrl = resolveHoplineAppUrl(
		user?.dataPrivacyPath,
		getHoplineEnvironmentConfig().appBaseUrl,
	);
	const [balance, setBalance] = useState<HoplineAccountBalance | null>(null);
	const [organizationBalance, setOrganizationBalance] =
		useState<HoplineAccountOrganizationBalance | null>(null);
	const [organizations, setOrganizations] = useState<
		HoplineAccountOrganization[]
	>([]);
	const [hoplinePassModels, setClinePassModels] = useState<string[] | null>(
		null,
	);
	const hoplinePassGenerationRef = useRef(0);
	const [overviewLoading, setOverviewLoading] = useState(true);
	const [overviewError, setOverviewError] = useState<string | null>(null);
	// Signed out is an expected state carried by a typed sidecar result (or a
	// definitive auth error from older sidecars), tracked separately from
	// failures so it renders the sign-in prompt instead of an error card.
	const [signedOut, setSignedOut] = useState(false);
	const [signingOut, setSigningOut] = useState(false);
	// Organization id being switched to, "" while switching to the personal
	// account, null when no switch is in flight.
	const [switchTargetId, setSwitchTargetId] = useState<string | null>(null);

	// Usage data
	const [usageTransactions, setUsageTransactions] = useState<
		HoplineAccountUsageTransaction[]
	>([]);
	const [usageLoading, setUsageLoading] = useState(false);
	const [usageError, setUsageError] = useState<string | null>(null);
	const [usageLoaded, setUsageLoaded] = useState(false);
	const usageGenerationRef = useRef(0);

	// Billing data
	const [paymentTransactions, setPaymentTransactions] = useState<
		HoplineAccountPaymentTransaction[]
	>([]);
	const [billingLoading, setBillingLoading] = useState(false);
	const [billingError, setBillingError] = useState<string | null>(null);
	const [billingLoaded, setBillingLoaded] = useState(false);
	const activeOrganization = organizations.find((org) => org.active) ?? null;

	const resetAccountData = useCallback(() => {
		setUser(null);
		setBalance(null);
		setOrganizationBalance(null);
		setOrganizations([]);
		hoplinePassGenerationRef.current += 1;
		setClinePassModels(null);
		setUsageTransactions([]);
		setUsageLoaded(false);
		setUsageError(null);
		setPaymentTransactions([]);
		setBillingLoaded(false);
		setBillingError(null);
	}, []);

	// -- Overview fetch --
	const loadOverview = useCallback(async () => {
		setOverviewLoading(true);
		setOverviewError(null);
		try {
			// Resolve the auth state first: when the session is signed out the
			// remaining account commands would just fail the same way, so they
			// are never fired.
			const userData = await fetchAccountUser();
			if (isHoplineAccountNotAuthenticatedResult(userData)) {
				resetAccountData();
				setSignedOut(true);
				return;
			}
			// The subscription card is optional, so it neither delays nor breaks the page.
			const generation = ++hoplinePassGenerationRef.current;
			void fetchClinePassModels().then(
				(models) => {
					if (hoplinePassGenerationRef.current === generation) {
						setClinePassModels(models);
					}
				},
				() => {},
			);
			const [balanceData, orgsData] = await Promise.all([
				fetchAccountBalance(),
				fetchAccountOrganizations(),
			]);
			if (
				isHoplineAccountNotAuthenticatedResult(balanceData) ||
				isHoplineAccountNotAuthenticatedResult(orgsData)
			) {
				resetAccountData();
				setSignedOut(true);
				return;
			}
			const nextActiveOrganization =
				orgsData.find((organization) => organization.active) ?? null;
			const organizationBalanceData = nextActiveOrganization
				? await fetchOrganizationBalance(nextActiveOrganization.organizationId)
				: null;
			if (isHoplineAccountNotAuthenticatedResult(organizationBalanceData)) {
				resetAccountData();
				setSignedOut(true);
				return;
			}
			setSignedOut(false);
			setUser(userData);
			setBalance(balanceData);
			setOrganizationBalance(organizationBalanceData);
			setOrganizations(orgsData);
		} catch (err) {
			resetAccountData();
			const message = normalizeAccountViewError(err, locale).message;
			if (isAccountAuthError(message)) {
				setSignedOut(true);
			} else {
				setOverviewError(message);
			}
		} finally {
			setOverviewLoading(false);
		}
	}, [resetAccountData, locale]);

	useEffect(() => {
		void loadOverview();
	}, [loadOverview]);

	const {
		signIn,
		cancelSignIn,
		signingIn,
		cancelling,
		error: signInError,
	} = useHoplineSignIn({
		onSuccess: async () => {
			await loadOverview();
			setActiveTab("overview");
		},
		onSettled: () => {
			invalidateProviderCatalogCache();
			void refreshAccount();
		},
	});
	const deviceUserCode = useOAuthUserCode(signingIn);

	const signOut = async () => {
		setSigningOut(true);
		try {
			await desktopClient.invoke("save_provider_settings", {
				provider: "cline",
				api_key: "",
				settings: {
					auth: {
						accessToken: "",
						refreshToken: "",
						accountId: "",
					},
				},
			});
			resetAccountData();
			setActiveTab("overview");
			setOverviewError(null);
			setSignedOut(true);
		} catch (err) {
			const message = normalizeAccountViewError(err, locale).message;
			setOverviewError(message);
		} finally {
			invalidateProviderCatalogCache();
			setSigningOut(false);
			void refreshAccount();
		}
	};

	const switchAccount = async (organizationId: string | null) => {
		if (switchTargetId !== null) {
			return;
		}
		setSwitchTargetId(organizationId ?? "");
		try {
			await switchActiveAccount(organizationId);
			await loadOverview();
		} catch (err) {
			const message = normalizeAccountViewError(err, locale).message;
			setOverviewError(message);
		} finally {
			setSwitchTargetId(null);
			void refreshAccount();
		}
	};

	// -- Usage fetch (lazy on tab switch) --
	const loadUsage = useCallback(async () => {
		const generation = usageGenerationRef.current;
		setUsageLoading(true);
		setUsageError(null);
		try {
			const data = activeOrganization
				? await fetchOrganizationUsageTransactions(
						activeOrganization.organizationId,
						activeOrganization.memberId,
					)
				: await fetchUsageTransactions();
			if (usageGenerationRef.current !== generation) return;
			// The token can expire mid-session: render the sign-in state
			// instead of an error toast.
			if (isHoplineAccountNotAuthenticatedResult(data)) {
				resetAccountData();
				setSignedOut(true);
				setActiveTab("overview");
				return;
			}
			setUsageTransactions(data);
			setUsageLoaded(true);
		} catch (err) {
			if (usageGenerationRef.current !== generation) return;
			const message = normalizeAccountViewError(err, locale).message;
			setUsageError(message);
		} finally {
			if (usageGenerationRef.current === generation) {
				setUsageLoading(false);
			}
		}
	}, [activeOrganization, resetAccountData, locale]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: we need to reset usage state when the organization changes
	useEffect(() => {
		usageGenerationRef.current += 1;
		setUsageTransactions([]);
		setUsageLoaded(false);
		setUsageError(null);
	}, [activeOrganization?.organizationId]);

	useEffect(() => {
		if (activeTab === "usage" && !usageLoaded) {
			void loadUsage();
		}
	}, [activeTab, usageLoaded, loadUsage]);

	// -- Billing fetch (lazy on tab switch) --
	const loadBilling = useCallback(async () => {
		setBillingLoading(true);
		setBillingError(null);
		try {
			const data = await fetchPaymentTransactions();
			if (isHoplineAccountNotAuthenticatedResult(data)) {
				resetAccountData();
				setSignedOut(true);
				setActiveTab("overview");
				return;
			}
			setPaymentTransactions(data);
			setBillingLoaded(true);
		} catch (err) {
			const message = normalizeAccountViewError(err, locale).message;
			setBillingError(message);
		} finally {
			setBillingLoading(false);
		}
	}, [resetAccountData, locale]);

	useEffect(() => {
		if (activeTab === "billing" && !billingLoaded) {
			void loadBilling();
		}
	}, [activeTab, billingLoaded, loadBilling]);

	// -- Formatters --

	const formatDate = (dateStr: string) => {
		return new Date(dateStr).toLocaleDateString(locale, {
			month: "short",
			day: "numeric",
			year: "numeric",
		});
	};

	const formatTime = (dateStr: string) => {
		return new Date(dateStr).toLocaleTimeString(locale, {
			hour: "numeric",
			minute: "2-digit",
		});
	};

	const formatCreditBalance = (value: number, decimalPlaces = 2) => {
		return new Intl.NumberFormat(locale, {
			minimumFractionDigits: decimalPlaces,
			maximumFractionDigits: decimalPlaces,
		}).format(value / 1_000_000);
	};

	const displayedBalance = activeOrganization
		? (organizationBalance?.balance ?? balance?.balance ?? null)
		: (balance?.balance ?? null);

	const tabs = ["overview", "usage", "billing"] as const;

	// -- Shared error / loading UI --

	const renderError = (message: string, onRetry: () => void) => (
		<div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
			<AlertCircle className="h-8 w-8 text-destructive" />
			<p className="text-sm text-muted-foreground max-w-md">{message}</p>
			<button
				type="button"
				onClick={onRetry}
				className="flex items-center gap-2 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
			>
				<RefreshCw className="h-4 w-4" />
				{te("settingsCore.retry")}
			</button>
		</div>
	);

	const renderSignedOut = () => (
		<div className="rounded-lg border border-border p-6">
			<div className="mx-auto flex max-w-xl flex-col items-center gap-4 py-8 text-center">
				<div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
					<UserCircleIcon className="h-6 w-6" />
				</div>
				<div>
					<h3 className="text-lg font-semibold text-foreground">
						{te("settingsCore.signInTitle")}
					</h3>
					<p className="mt-2 text-sm text-muted-foreground">
						{te("settingsCore.signInDescription")}
					</p>
				</div>
				<div className="flex flex-wrap items-center justify-center gap-2">
					<button
						type="button"
						disabled={signingIn || signingOut}
						onClick={() => {
							setOverviewError(null);
							void signIn();
						}}
						className="flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
					>
						{signingIn ? (
							<Loader2 className="h-4 w-4 animate-spin" />
						) : (
							<LogIn className="h-4 w-4" />
						)}
						{signingIn
							? te("settingsCore.signingIn")
							: te("settingsCore.signIn")}
					</button>
					{signingIn || canSignUp ? (
						<button
							type="button"
							disabled={cancelling}
							onClick={() =>
								void (signingIn
									? cancelSignIn()
									: openExternalUrl(CREATE_ACCOUNT_URL))
							}
							className="flex items-center gap-2 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-60"
						>
							{signingIn
								? te("settingsCore.cancel")
								: te("settingsCore.createAccount")}
							{!signingIn && <ExternalLink className="h-4 w-4" />}
						</button>
					) : null}
				</div>
				{signInError && (
					<p role="alert" className="text-sm text-destructive">
						{signInError}
					</p>
				)}
				{signingIn && deviceUserCode ? (
					<p className="text-sm text-muted-foreground">
						{te("settingsCore.confirmCodeInBrowser")}
						<span className="font-mono font-medium text-foreground">
							{deviceUserCode}
						</span>
					</p>
				) : null}
			</div>
		</div>
	);

	const renderLoading = () => (
		<div className="flex items-center justify-center py-12">
			<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
		</div>
	);

	const renderAccountRow = (input: {
		key: string;
		name: string;
		subtitle: string;
		icon: React.ReactNode;
		active: boolean;
		switching: boolean;
		onSelect: () => void;
	}) => (
		<button
			key={input.key}
			type="button"
			disabled={input.active || switchTargetId !== null}
			onClick={input.onSelect}
			className={cn(
				"flex w-full items-center gap-3 rounded-lg border border-border px-4 py-3 text-left transition-colors",
				input.active ? "cursor-default" : "hover:bg-surface-hover-lighter",
				!input.active && switchTargetId !== null && "opacity-60",
			)}
		>
			<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-foreground">
				{input.icon}
			</div>
			<div className="min-w-0 flex-1">
				<p className="text-sm font-medium text-foreground">{input.name}</p>
				<p className="text-xs text-muted-foreground capitalize">
					{input.subtitle}
				</p>
			</div>
			{input.switching ? (
				<Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
			) : input.active ? (
				<span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
					{te("settingsCore.active")}
				</span>
			) : (
				<span className="text-xs text-muted-foreground">
					{te("settingsCore.switch")}
				</span>
			)}
		</button>
	);

	return (
		<PageFrame contentClassName="max-w-3xl">
			<PageHeader
				description={
					user || !canSignUp ? undefined : te("settingsCore.headerDescription")
				}
				meta={<InUseBadge section="Account" />}
				title={te("settingsCore.accountTitle")}
				actions={
					user ? (
						<button
							type="button"
							disabled={signingIn || signingOut}
							onClick={() => void signOut()}
							className="flex items-center gap-2 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-60"
						>
							{signingOut ? (
								<Loader2 className="size-4 animate-spin" />
							) : (
								<LogOut className="size-4" />
							)}
							{signingOut
								? te("settingsCore.signingOut")
								: te("settingsCore.signOut")}
						</button>
					) : undefined
				}
			/>

			{/* Tabs */}
			<div className="mb-6 flex items-center gap-0 border-b border-border">
				{tabs.map((tab) => {
					const disabled = !user && tab !== "overview";
					return (
						<button
							key={tab}
							type="button"
							disabled={disabled}
							onClick={() => setActiveTab(tab)}
							className={cn(
								"relative px-4 py-2.5 text-sm font-medium capitalize transition-colors",
								activeTab === tab
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground",
								disabled &&
									"cursor-not-allowed opacity-45 hover:text-muted-foreground",
							)}
						>
							{te(
								tab === "overview"
									? "settingsCore.tabOverview"
									: tab === "usage"
										? "settingsCore.tabUsage"
										: "settingsCore.tabBilling",
							)}
							{activeTab === tab && (
								<span className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" />
							)}
						</button>
					);
				})}
			</div>

			{/* Overview Tab */}
			{activeTab === "overview" && (
				<div className="flex flex-col gap-6">
					{overviewLoading && renderLoading()}
					{!overviewLoading && signedOut && renderSignedOut()}
					{overviewError && renderError(overviewError, loadOverview)}
					{!overviewLoading && !signedOut && !overviewError && user && (
						<>
							{/* User Profile Card */}
							<div className="rounded-lg border border-border p-5">
								<div className="flex items-start gap-4">
									<div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-(--accent-a3) text-2xl font-bold text-primary">
										{user.displayName?.charAt(0) ??
											user.email?.charAt(0) ??
											"?"}
									</div>
									<div className="min-w-0 flex-1">
										<h3 className="text-lg font-semibold text-foreground">
											{user.displayName || user.email}
										</h3>
										<p className="mt-0.5 text-sm text-muted-foreground">
											{user.email}
										</p>
										<p className="mt-2 text-xs text-muted-foreground">
											{te("settingsCore.memberSince", {
												date: formatDate(user.createdAt),
											})}
										</p>
									</div>
									<div className="flex items-center gap-1">
										{privacySettingsUrl && (
											<button
												type="button"
												title={te("settingsCore.privacySettings")}
												onClick={() => void openExternalUrl(privacySettingsUrl)}
												className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
											>
												<ShieldCheck className="h-4 w-4" />
											</button>
										)}
										<button
											type="button"
											title={te("settingsCore.openDashboard")}
											onClick={() => void openExternalUrl(DASHBOARD_URL)}
											className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
										>
											<ExternalLink className="h-4 w-4" />
										</button>
									</div>
								</div>
							</div>

							{hoplinePassModels ? (
								<div className="rounded-lg border border-border p-5">
									<div className="mb-4 flex items-center justify-between">
										<div className="flex items-center gap-3">
											<Sparkles className="h-5 w-5 text-primary" />
											<h3 className="text-sm font-semibold text-foreground">
												ClinePass
											</h3>
											<span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
												{" "}
												{te("settingsCore.active")}{" "}
											</span>
										</div>
										<button
											type="button"
											onClick={() => void openExternalUrl(CLINE_PASS_URL)}
											className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
										>
											{" "}
											{te("settingsCore.manage")}{" "}
											<ExternalLink className="h-3.5 w-3.5" />
										</button>
									</div>
									{hoplinePassModels.length > 0 ? (
										<>
											<p className="mb-2 text-xs font-medium text-muted-foreground">
												{" "}
												{te("settingsCore.includedModels")}{" "}
											</p>
											<div className="flex flex-wrap gap-1.5">
												{hoplinePassModels.map((model) => (
													<span
														className="rounded-md border border-border px-2 py-0.5 text-xs text-foreground"
														key={model}
													>
														{model}
													</span>
												))}
											</div>
										</>
									) : null}
									<p className="mt-3 text-xs text-muted-foreground">
										{activeOrganization
											? te("settingsCore.hoplinePassOrgNote")
											: te("settingsCore.hoplinePassNote")}
									</p>
								</div>
							) : null}

							{/* Balance Card */}
							{displayedBalance !== null && (
								<div className="rounded-lg border border-border p-5">
									<div className="flex items-center justify-between mb-4">
										<div className="flex items-center gap-3">
											<CreditCard className="h-5 w-5 text-primary" />
											<h3 className="text-sm font-semibold text-foreground">
												{activeOrganization
													? te("settingsCore.balanceTitleOrg", {
															name: activeOrganization.name,
														})
													: te("settingsCore.creditsBalance")}
											</h3>
										</div>
										{canPurchase ? (
											<button
												type="button"
												onClick={() =>
													void openExternalUrl(
														activeOrganization
															? ORGANIZATION_CREDITS_URL
															: USER_CREDITS_URL,
													)
												}
												className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
											>
												<Plus className="h-3.5 w-3.5" />
												{te("settingsCore.credit")}
											</button>
										) : (
											<span className="text-xs text-muted-foreground">
												{HOPLINE_CREDIT_PURCHASES_ENDED}
											</span>
										)}
									</div>
									<div className="flex items-baseline gap-2">
										<span className="text-3xl font-bold text-foreground">
											${formatCreditBalance(displayedBalance)}
										</span>
									</div>
									{activeOrganization && balance && (
										<p className="mt-2 text-xs text-muted-foreground">
											{te("settingsCore.personalAccountCredits", {
												amount: formatCreditBalance(balance.balance),
											})}
										</p>
									)}
								</div>
							)}

							{/* Organizations */}
							<div className="rounded-lg border border-border p-5">
								<div className="flex items-center justify-between mb-4">
									<div className="flex items-center gap-3">
										<Building className="h-5 w-5 text-muted-foreground" />
										<h3 className="text-sm font-semibold text-foreground">
											{te("settingsCore.organizations")}
										</h3>
									</div>
									{canPurchase && (
										<button
											type="button"
											onClick={() =>
												void openExternalUrl(CREATE_ORGANIZATION_URL)
											}
											className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground "
										>
											<Plus className="h-3.5 w-3.5" />
											{te("settingsCore.create")}
										</button>
									)}
								</div>
								<div className="flex flex-col gap-2">
									{renderAccountRow({
										key: "personal",
										name: te("settingsCore.personal"),
										subtitle: user.email ?? te("settingsCore.personalAccount"),
										icon: <User className="h-4 w-4" />,
										active: !activeOrganization,
										switching: switchTargetId === "",
										onSelect: () => void switchAccount(null),
									})}
									{organizations.map((org) =>
										renderAccountRow({
											key: org.organizationId,
											name: org.name,
											subtitle: org.roles.join(", "),
											icon: org.name.charAt(0),
											active: org.active,
											switching: switchTargetId === org.organizationId,
											onSelect: () => void switchAccount(org.organizationId),
										}),
									)}
								</div>
							</div>
						</>
					)}
				</div>
			)}

			{/* Usage Tab */}
			{activeTab === "usage" && (
				<div>
					<p className="mb-6 text-sm text-muted-foreground">
						{activeOrganization
							? te("settingsCore.usageDescriptionOrg", {
									name: activeOrganization.name,
								})
							: te("settingsCore.usageDescription")}
					</p>
					{usageLoading && renderLoading()}
					{usageError && renderError(usageError, loadUsage)}
					{!usageLoading && !usageError && usageLoaded && (
						<div className="overflow-hidden rounded-lg border border-border">
							<div className="grid grid-cols-[minmax(0,1fr)_5.5rem_4.5rem_5.5rem] gap-4 border-b border-border bg-secondary/50 px-4 py-2.5 text-xs font-medium text-muted-foreground">
								<span>{te("settingsCore.modelColumn")}</span>
								<span className="text-right">
									{te("settingsCore.tokensColumn")}
								</span>
								<span className="text-right">
									{te("settingsCore.creditsColumn")}
								</span>
								<span className="text-right">
									{te("settingsCore.timeColumn")}
								</span>
							</div>
							{usageTransactions.length === 0 ? (
								<p className="px-4 py-8 text-center text-sm text-muted-foreground">
									{te("settingsCore.noUsageTransactions")}
								</p>
							) : (
								<div className="divide-y divide-border">
									{usageTransactions.map((tx) => (
										<div
											key={tx.id}
											className="grid grid-cols-[minmax(0,1fr)_5.5rem_4.5rem_5.5rem] gap-4 px-4 py-3 text-sm hover:bg-surface-hover"
										>
											<div className="min-w-0">
												<p className="font-medium text-foreground truncate">
													{tx.aiModelName}
												</p>
												<p className="text-xs text-muted-foreground">
													{tx.aiInferenceProviderName}
												</p>
											</div>
											<div className="text-right text-muted-foreground">
												{tx.totalTokens.toLocaleString()}
											</div>
											<div className="text-right text-foreground font-medium">
												{formatCreditBalance(tx.creditsUsed)}
											</div>
											<div className="text-right text-xs text-muted-foreground">
												<p>{formatDate(tx.createdAt)}</p>
												<p>{formatTime(tx.createdAt)}</p>
											</div>
										</div>
									))}
								</div>
							)}
							<div className="flex justify-center border-t border-border px-4 py-3">
								<button
									type="button"
									onClick={() => void openExternalUrl(USAGE_DASHBOARD_URL)}
									className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
								>
									{te("settingsCore.seeMore")}
									<ExternalLink className="h-3.5 w-3.5" />
								</button>
							</div>
						</div>
					)}
				</div>
			)}

			{/* Billing Tab */}
			{activeTab === "billing" && (
				<div>
					<p className="mb-6 text-sm text-muted-foreground">
						{te("settingsCore.billingDescription")}
					</p>
					{billingLoading && renderLoading()}
					{billingError && renderError(billingError, loadBilling)}
					{!billingLoading &&
						!billingError &&
						billingLoaded &&
						(paymentTransactions.length === 0 ? (
							<p className="py-8 text-center text-sm text-muted-foreground">
								{te("settingsCore.noPaymentTransactions")}
							</p>
						) : (
							<div className="rounded-lg border border-border overflow-hidden">
								<div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-border bg-secondary/50 px-4 py-2.5 text-xs font-medium text-muted-foreground">
									<span>{te("settingsCore.dateColumn")}</span>
									<span className="text-right">
										{te("settingsCore.amountColumn")}
									</span>
									<span className="text-right">
										{te("settingsCore.creditsColumn")}
									</span>
								</div>
								<div className="divide-y divide-border">
									{paymentTransactions.map((tx) => (
										<div
											key={`${tx.paidAt}-${tx.amountCents}-${tx.credits}`}
											className="grid grid-cols-[1fr_auto_auto] gap-4 px-4 py-3 text-sm hover:bg-surface-hover"
										>
											<div className="flex items-center gap-3">
												<Receipt className="h-4 w-4 text-muted-foreground" />
												<span className="text-foreground">
													{formatDate(tx.paidAt)}
												</span>
											</div>
											<div className="text-right text-foreground font-medium">
												${(tx.amountCents / 100).toFixed(2)}
											</div>
											<div className="text-right text-primary font-medium">
												+{formatCreditBalance(tx.credits)}
											</div>
										</div>
									))}
								</div>
							</div>
						))}
				</div>
			)}
		</PageFrame>
	);
}
