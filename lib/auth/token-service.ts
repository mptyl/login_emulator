import { OIDCConfig, OIDCDiscovery } from "./oidc-client";

export interface TokenResponse {
    access_token: string;
    refresh_token?: string;
    id_token?: string;
    token_type: string;
    expires_in: number;
    scope?: string;
}

export interface JWTPayload {
    sub: string;
    iss: string;
    aud: string | string[];
    exp: number;
    iat: number;
    name?: string;
    email?: string;
    preferred_username?: string;
    roles?: string[];
    jobTitle?: string;
    department?: string;
    [key: string]: unknown;
}

const TOKEN_STORAGE_KEY = "auth_tokens";
const PKCE_STORAGE_KEY = "auth_pkce";
const STATE_STORAGE_KEY = "auth_state";

/**
 * Exchange authorization code for tokens
 */
export async function exchangeCodeForTokens(
    code: string,
    verifier: string,
    config: OIDCConfig,
    discovery: OIDCDiscovery
): Promise<TokenResponse> {
    const body = new URLSearchParams({
        grant_type: "authorization_code",
        client_id: config.clientId,
        code: code,
        redirect_uri: config.redirectUri,
        code_verifier: verifier,
    });

    if (config.clientSecret) {
        body.append("client_secret", config.clientSecret);
    }

    const response = await fetch(discovery.token_endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Token exchange failed: ${error}`);
    }

    return response.json();
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(
    refreshToken: string,
    config: OIDCConfig,
    discovery: OIDCDiscovery
): Promise<TokenResponse> {
    const body = new URLSearchParams({
        grant_type: "refresh_token",
        client_id: config.clientId,
        refresh_token: refreshToken,
    });

    if (config.clientSecret) {
        body.append("client_secret", config.clientSecret);
    }

    const response = await fetch(discovery.token_endpoint, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Token refresh failed: ${error}`);
    }

    return response.json();
}

/**
 * Parse a JWT token without verifying signature
 * (signature verification is done server-side)
 */
export function parseJWT(token: string): JWTPayload {
    const parts = token.split(".");
    if (parts.length !== 3) {
        throw new Error("Invalid JWT format");
    }

    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
}

/**
 * Check if a token is expired (with 60 second buffer)
 */
export function isTokenExpired(token: string, bufferSeconds = 60): boolean {
    try {
        const payload = parseJWT(token);
        const now = Math.floor(Date.now() / 1000);
        return payload.exp < now + bufferSeconds;
    } catch {
        return true;
    }
}

/**
 * Store tokens in localStorage
 */
export function storeTokens(tokens: TokenResponse): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

/**
 * Retrieve tokens from localStorage
 */
export function getStoredTokens(): TokenResponse | null {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!stored) return null;

    try {
        return JSON.parse(stored);
    } catch {
        return null;
    }
}

/**
 * Clear stored tokens
 */
export function clearTokens(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
}

/**
 * Store PKCE verifier for later use
 */
export function storePKCE(verifier: string): void {
    sessionStorage.setItem(PKCE_STORAGE_KEY, verifier);
}

/**
 * Get and clear stored PKCE verifier
 */
export function getPKCE(): string | null {
    const verifier = sessionStorage.getItem(PKCE_STORAGE_KEY);
    sessionStorage.removeItem(PKCE_STORAGE_KEY);
    return verifier;
}

/**
 * Store state for CSRF validation
 */
export function storeState(state: string): void {
    sessionStorage.setItem(STATE_STORAGE_KEY, state);
}

/**
 * Get and clear stored state
 */
export function getState(): string | null {
    const state = sessionStorage.getItem(STATE_STORAGE_KEY);
    sessionStorage.removeItem(STATE_STORAGE_KEY);
    return state;
}

/**
 * Get user info from token
 */
export function getUserFromToken(accessToken: string): JWTPayload | null {
    try {
        return parseJWT(accessToken);
    } catch {
        return null;
    }
}
