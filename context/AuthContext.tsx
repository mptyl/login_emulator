"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
    AUTH_CONFIG,
    fetchDiscovery,
    generatePKCE,
    generateState,
    buildAuthorizationUrl,
    exchangeCodeForTokens,
    refreshAccessToken,
    getStoredTokens,
    storeTokens,
    clearTokens,
    storePKCE,
    storeState,
    isTokenExpired,
    parseJWT,
    type OIDCDiscovery,
    type TokenResponse,
    type JWTPayload,
} from "@/lib/auth";

interface User {
    id: string;
    email: string;
    name: string;
    jobTitle?: string;
    department?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    accessToken: string | null;
    login: () => Promise<void>;
    logout: () => Promise<void>;
    refreshSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [discovery, setDiscovery] = useState<OIDCDiscovery | null>(null);

    // Extract user info from token
    const extractUser = useCallback((payload: JWTPayload): User => {
        return {
            id: payload.sub,
            email: payload.email || payload.preferred_username || "",
            name: payload.name || payload.preferred_username || "User",
            jobTitle: payload.jobTitle as string | undefined,
            department: payload.department as string | undefined,
        };
    }, []);

    // Initialize auth state from stored tokens
    useEffect(() => {
        const initAuth = async () => {
            try {
                // Fetch discovery document
                const disc = await fetchDiscovery(AUTH_CONFIG.issuer);
                setDiscovery(disc);

                // Check for stored tokens
                const tokens = getStoredTokens();
                if (tokens?.access_token) {
                    if (!isTokenExpired(tokens.access_token)) {
                        const payload = parseJWT(tokens.access_token);
                        setUser(extractUser(payload));
                        setAccessToken(tokens.access_token);
                    } else if (tokens.refresh_token) {
                        // Try to refresh
                        try {
                            const newTokens = await refreshAccessToken(
                                tokens.refresh_token,
                                AUTH_CONFIG,
                                disc
                            );
                            storeTokens(newTokens);
                            const payload = parseJWT(newTokens.access_token);
                            setUser(extractUser(payload));
                            setAccessToken(newTokens.access_token);
                        } catch {
                            clearTokens();
                        }
                    } else {
                        clearTokens();
                    }
                }
            } catch (error) {
                console.error("Failed to initialize auth:", error);
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();
    }, [extractUser]);

    // Auto-refresh token before expiration
    useEffect(() => {
        if (!accessToken || !discovery) return;

        const checkAndRefresh = async () => {
            const tokens = getStoredTokens();
            if (tokens?.access_token && isTokenExpired(tokens.access_token, 300)) {
                // Refresh 5 minutes before expiry
                if (tokens.refresh_token) {
                    try {
                        const newTokens = await refreshAccessToken(
                            tokens.refresh_token,
                            AUTH_CONFIG,
                            discovery
                        );
                        storeTokens(newTokens);
                        const payload = parseJWT(newTokens.access_token);
                        setUser(extractUser(payload));
                        setAccessToken(newTokens.access_token);
                    } catch {
                        // Refresh failed, user will need to re-login
                        clearTokens();
                        setUser(null);
                        setAccessToken(null);
                    }
                }
            }
        };

        // Check every minute
        const interval = setInterval(checkAndRefresh, 60000);
        return () => clearInterval(interval);
    }, [accessToken, discovery, extractUser]);

    const login = useCallback(async () => {
        if (!discovery) {
            const disc = await fetchDiscovery(AUTH_CONFIG.issuer);
            setDiscovery(disc);
        }

        const disc = discovery || (await fetchDiscovery(AUTH_CONFIG.issuer));
        const pkce = await generatePKCE();
        const state = generateState();

        // Store for callback
        storePKCE(pkce.verifier);
        storeState(state);

        // Redirect to authorization endpoint
        const authUrl = buildAuthorizationUrl(AUTH_CONFIG, disc, pkce, state);
        window.location.href = authUrl;
    }, [discovery]);

    const logout = useCallback(async () => {
        clearTokens();
        setUser(null);
        setAccessToken(null);

        // Optionally redirect to end_session_endpoint
        if (discovery?.end_session_endpoint) {
            window.location.href = `${discovery.end_session_endpoint}?post_logout_redirect_uri=${encodeURIComponent(window.location.origin + "/login")}`;
        }
    }, [discovery]);

    const refreshSession = useCallback(async (): Promise<boolean> => {
        const tokens = getStoredTokens();
        if (!tokens?.refresh_token || !discovery) return false;

        try {
            const newTokens = await refreshAccessToken(
                tokens.refresh_token,
                AUTH_CONFIG,
                discovery
            );
            storeTokens(newTokens);
            const payload = parseJWT(newTokens.access_token);
            setUser(extractUser(payload));
            setAccessToken(newTokens.access_token);
            return true;
        } catch {
            clearTokens();
            setUser(null);
            setAccessToken(null);
            return false;
        }
    }, [discovery, extractUser]);

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                isLoading,
                accessToken,
                login,
                logout,
                refreshSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
