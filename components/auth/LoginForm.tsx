"use client";

import { useState } from "react";
import { LogIn, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

export function LoginForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            await login();
            // The login function redirects to the authorization endpoint
            // so we won't reach this point unless there's an error
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className="text-2xl font-bold tracking-tight">
                        Welcome to Elysia
                    </CardTitle>
                    <CardDescription>
                        Sign in with your Microsoft Entra account
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleLogin}>
                    <CardContent className="space-y-4">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                            >
                                {error}
                            </motion.div>
                        )}

                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">
                                You will be redirected to Microsoft Entra for authentication
                            </p>
                        </div>

                        <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
                            <p className="text-xs text-muted-foreground mb-2">Test accounts available:</p>
                            <ul className="text-xs text-muted-foreground space-y-1">
                                <li>• test@contoso.onmicrosoft.com / Test123!</li>
                                <li>• admin@contoso.onmicrosoft.com / Password123!</li>
                                <li>• user1@contoso.onmicrosoft.com / User1Pass!</li>
                            </ul>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <Button
                            type="submit"
                            className="w-full"
                            variant="accent"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Redirecting...
                                </>
                            ) : (
                                <>
                                    <LogIn className="mr-2 h-4 w-4" />
                                    Sign in with Microsoft Entra
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </motion.div>
    );
}
