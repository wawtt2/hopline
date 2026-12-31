import type {
	HoplineAccountActionRequest,
	ProviderActionRequest,
} from "@hopline/shared";
import type {
	HoplineAccountBalance,
	HoplineAccountOrganization,
	HoplineAccountOrganizationBalance,
	HoplineAccountOrganizationUsageTransaction,
	HoplineAccountPaymentTransaction,
	HoplineAccountUsageTransaction,
	HoplineAccountUser,
	FeaturebaseTokenResponse,
	UserCurrentPlan,
} from "./types";

export interface HoplineAccountOperations {
	fetchMe(): Promise<HoplineAccountUser>;
	fetchBalance(userId?: string): Promise<HoplineAccountBalance>;
	fetchUsageTransactions(
		userId?: string,
	): Promise<HoplineAccountUsageTransaction[]>;
	fetchPaymentTransactions(
		userId?: string,
	): Promise<HoplineAccountPaymentTransaction[]>;
	fetchUserOrganizations(): Promise<HoplineAccountOrganization[]>;
	fetchOrganizationBalance(
		organizationId: string,
	): Promise<HoplineAccountOrganizationBalance>;
	fetchOrganizationUsageTransactions(input: {
		organizationId: string;
		memberId?: string;
	}): Promise<HoplineAccountOrganizationUsageTransaction[]>;
	switchAccount(organizationId?: string | null): Promise<void>;
	fetchFeaturebaseToken?(): Promise<FeaturebaseTokenResponse | undefined>;
	fetchCurrentUserPlan?(): Promise<UserCurrentPlan | undefined>;
}

export function isHoplineAccountActionRequest(
	request: ProviderActionRequest,
): request is HoplineAccountActionRequest {
	return request.action === "hoplineAccount";
}

export async function executeHoplineAccountAction(
	request: HoplineAccountActionRequest,
	service: HoplineAccountOperations,
): Promise<unknown> {
	switch (request.operation) {
		case "fetchMe":
			return service.fetchMe();
		case "fetchBalance":
			return service.fetchBalance(request.userId);
		case "fetchUsageTransactions":
			return service.fetchUsageTransactions(request.userId);
		case "fetchPaymentTransactions":
			return service.fetchPaymentTransactions(request.userId);
		case "fetchUserOrganizations":
			return service.fetchUserOrganizations();
		case "fetchOrganizationBalance":
			return service.fetchOrganizationBalance(request.organizationId);
		case "fetchOrganizationUsageTransactions":
			return service.fetchOrganizationUsageTransactions({
				organizationId: request.organizationId,
				memberId: request.memberId,
			});
		case "switchAccount":
			await service.switchAccount(request.organizationId);
			return { updated: true };
		case "fetchFeaturebaseToken":
			return service.fetchFeaturebaseToken?.();
		case "fetchCurrentUserPlan":
			return service.fetchCurrentUserPlan?.();
		default: {
			const exhaustive: never = request;
			throw new Error(
				`Unsupported Hopline account operation: ${String(exhaustive)}`,
			);
		}
	}
}

export interface ProviderActionExecutor {
	runProviderAction(request: ProviderActionRequest): Promise<{
		result: unknown;
	}>;
}

export class RpcHoplineAccountService implements HoplineAccountOperations {
	private readonly executor: ProviderActionExecutor;

	constructor(executor: ProviderActionExecutor) {
		this.executor = executor;
	}

	public async fetchMe(): Promise<HoplineAccountUser> {
		return this.request<HoplineAccountUser>({
			action: "hoplineAccount",
			operation: "fetchMe",
		});
	}

	public async fetchBalance(userId?: string): Promise<HoplineAccountBalance> {
		return this.request<HoplineAccountBalance>({
			action: "hoplineAccount",
			operation: "fetchBalance",
			...(userId?.trim() ? { userId: userId.trim() } : {}),
		});
	}

	public async fetchUsageTransactions(
		userId?: string,
	): Promise<HoplineAccountUsageTransaction[]> {
		return this.request<HoplineAccountUsageTransaction[]>({
			action: "hoplineAccount",
			operation: "fetchUsageTransactions",
			...(userId?.trim() ? { userId: userId.trim() } : {}),
		});
	}

	public async fetchPaymentTransactions(
		userId?: string,
	): Promise<HoplineAccountPaymentTransaction[]> {
		return this.request<HoplineAccountPaymentTransaction[]>({
			action: "hoplineAccount",
			operation: "fetchPaymentTransactions",
			...(userId?.trim() ? { userId: userId.trim() } : {}),
		});
	}

	public async fetchUserOrganizations(): Promise<HoplineAccountOrganization[]> {
		return this.request<HoplineAccountOrganization[]>({
			action: "hoplineAccount",
			operation: "fetchUserOrganizations",
		});
	}

	public async fetchOrganizationBalance(
		organizationId: string,
	): Promise<HoplineAccountOrganizationBalance> {
		const orgId = organizationId.trim();
		if (!orgId) {
			throw new Error("organizationId is required");
		}
		return this.request<HoplineAccountOrganizationBalance>({
			action: "hoplineAccount",
			operation: "fetchOrganizationBalance",
			organizationId: orgId,
		});
	}

	public async fetchOrganizationUsageTransactions(input: {
		organizationId: string;
		memberId?: string;
	}): Promise<HoplineAccountOrganizationUsageTransaction[]> {
		const orgId = input.organizationId.trim();
		if (!orgId) {
			throw new Error("organizationId is required");
		}
		return this.request<HoplineAccountOrganizationUsageTransaction[]>({
			action: "hoplineAccount",
			operation: "fetchOrganizationUsageTransactions",
			organizationId: orgId,
			...(input.memberId?.trim() ? { memberId: input.memberId.trim() } : {}),
		});
	}

	public async switchAccount(organizationId?: string | null): Promise<void> {
		await this.request<{ updated: boolean }>({
			action: "hoplineAccount",
			operation: "switchAccount",
			organizationId: organizationId?.trim() || null,
		});
	}

	public async fetchFeaturebaseToken(): Promise<
		FeaturebaseTokenResponse | undefined
	> {
		return this.request<FeaturebaseTokenResponse | undefined>({
			action: "hoplineAccount",
			operation: "fetchFeaturebaseToken",
		});
	}

	public async fetchCurrentUserPlan(): Promise<UserCurrentPlan | undefined> {
		return this.request<UserCurrentPlan | undefined>({
			action: "hoplineAccount",
			operation: "fetchCurrentUserPlan",
		});
	}

	private async request<T>(request: HoplineAccountActionRequest): Promise<T> {
		const response = await this.executor.runProviderAction(request);
		return response.result as T;
	}
}
