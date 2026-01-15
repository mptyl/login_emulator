"use client";

import { Suspense, useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import {
    AUTH_CONFIG,
    fetchDiscovery,
    exchangeCodeForTokens,
    storeTokens,
    getPKCE,
    getState,
} from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function CallbackContent() {
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState("Processing authentication...");
    const router = useRouter();
    const searchParams = useSearchParams();
    const processedRef = useRef(false);

    useEffect(() => {
        const handleCallback = async () => {
            // Prevent multiple executions (caused by React Strict Mode or re-renders)
            if (processedRef.current) {
                return;
            }
            processedRef.current = true;

            try {
                // Get code and state from URL
                const code = searchParams.get("code");
                const returnedState = searchParams.get("state");
                const errorParam = searchParams.get("error");
                const errorDescription = searchParams.get("error_description");

                // Check for OAuth error
                if (errorParam) {
                    throw new Error(errorDescription || errorParam);
                }

                // Validate code exists
                if (!code) {
                    throw new Error("No authorization code received");
                }

                // Validate state (CSRF protection)
                const storedState = getState();
                if (!storedState || storedState !== returnedState) {
                    throw new Error("State mismatch - possible CSRF attack");
                }

                // Get stored PKCE verifier
                const verifier = getPKCE();
                if (!verifier) {
                    throw new Error("No PKCE verifier found");
                }

                setStatus("Exchanging code for tokens...");

                // Fetch discovery and exchange code
                const discovery = await fetchDiscovery(AUTH_CONFIG.issuer);
                const tokens = await exchangeCodeForTokens(
                    code,
                    verifier,
                    AUTH_CONFIG,
                    discovery
                );

                // Store tokens
                storeTokens(tokens);

                setStatus("Authentication successful! Redirecting...");

                // Redirect to success page
                setTimeout(() => {
                    router.push("/success");
                }, 500);
            } catch (err) {
                console.error("Callback error:", err);
                setError(err instanceof Error ? err.message : "Authentication failed");
            }
        };

        handleCallback();
    }, [searchParams, router]);

    if (error) {
        return (
            <Card className="w-full max-w-md border-destructive/50">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-destructive/20 flex items-center justify-center">
                        <AlertCircle className="h-8 w-8 text-destructive" />
                    </div>
                    <CardTitle className="text-xl text-destructive">
                        Authentication Failed
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-center text-muted-foreground text-sm">{error}</p>
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => router.push("/login")}
                    >
                        Back to Login
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-accent mx-auto mb-4" />
                <p className="text-lg font-medium">{status}</p>
                <p className="text-sm text-muted-foreground mt-2">
                    Please wait while we complete your sign-in
                </p>
            </CardContent>
        </Card>
    );
}

export default function CallbackPage() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
            <Suspense
                fallback={
                    <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-sm">
                        <CardContent className="p-8 text-center">
                            <Loader2 className="h-12 w-12 animate-spin text-accent mx-auto mb-4" />
                            <p className="text-lg font-medium">Loading...</p>
                        </CardContent>
                    </Card>
                }
            >
                <CallbackContent />
            </Suspense>
        </main>
    );
}
