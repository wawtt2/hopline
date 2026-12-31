export interface HoplineClientIdentity {
	name?: string;
	version?: string;
	platform?: string;
	platformVersion?: string;
}

interface HoplineClientIdentityGlobal {
	__hoplineClientIdentity?: HoplineClientIdentity;
}

function identityHolder(): HoplineClientIdentityGlobal {
	return globalThis as HoplineClientIdentityGlobal;
}

export function setHoplineClientIdentity(
	identity: HoplineClientIdentity | undefined,
): void {
	identityHolder().__hoplineClientIdentity = identity;
}

export function getHoplineClientIdentity(): HoplineClientIdentity | undefined {
	return identityHolder().__hoplineClientIdentity;
}
