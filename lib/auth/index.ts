// Authentication configuration
export const AUTH_CONFIG = {
    clientId: "test-app-123",
    clientSecret: "test-secret",
    issuer: "http://localhost:8029/common/v2.0",
    redirectUri: typeof window !== "undefined"
        ? `${window.location.origin}/callback`
        : "http://localhost:3029/callback",
    scopes: ["openid", "profile", "email", "offline_access"],
};

// Re-export all auth utilities
export * from "./oidc-client";
export * from "./token-service";
