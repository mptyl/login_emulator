/**
 * OIDC Discovery Document types and client
 */

export interface OIDCDiscovery {
    issuer: string;
    authorization_endpoint: string;
    token_endpoint: string;
    userinfo_endpoint: string;
    end_session_endpoint: string;
    jwks_uri: string;
    response_types_supported: string[];
    scopes_supported: string[];
    claims_supported: string[];
}

export interface OIDCConfig {
    clientId: string;
    clientSecret?: string;
    redirectUri: string;
    issuer: string;
    scopes: string[];
}

export interface PKCEPair {
    verifier: string;
    challenge: string;
}

/**
 * Fetch OIDC Discovery document from the issuer
 */
export async function fetchDiscovery(issuer: string): Promise<OIDCDiscovery> {
    const discoveryUrl = `${issuer}/.well-known/openid-configuration`;
    const response = await fetch(discoveryUrl);

    if (!response.ok) {
        throw new Error(`Failed to fetch OIDC discovery: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Generate a cryptographically random string for PKCE
 */
function generateRandomString(length: number): string {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Create SHA-256 hash and base64url encode it
 */
async function sha256Base64Url(str: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = new Uint8Array(hashBuffer);

    // Convert to base64url
    let base64 = btoa(String.fromCharCode.apply(null, Array.from(hashArray) as number[]));
    base64 = base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

    return base64;
}

/**
 * Generate PKCE code verifier and challenge pair
 */
export async function generatePKCE(): Promise<PKCEPair> {
    const verifier = generateRandomString(32);
    const challenge = await sha256Base64Url(verifier);

    return { verifier, challenge };
}

/**
 * Generate a random state value for CSRF protection
 */
export function generateState(): string {
    return generateRandomString(16);
}

/**
 * Build the authorization URL for the OAuth flow
 */
export function buildAuthorizationUrl(
    config: OIDCConfig,
    discovery: OIDCDiscovery,
    pkce: PKCEPair,
    state: string
): string {
    const params = new URLSearchParams({
        client_id: config.clientId,
        response_type: "code",
        redirect_uri: config.redirectUri,
        scope: config.scopes.join(" "),
        state: state,
        code_challenge: pkce.challenge,
        code_challenge_method: "S256",
        nonce: generateRandomString(16),
    });

    return `${discovery.authorization_endpoint}?${params.toString()}`;
}
