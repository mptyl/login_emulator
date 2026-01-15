"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, ExternalLink, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function SuccessPage() {
    const { user, isAuthenticated, isLoading, logout } = useAuth();
    const router = useRouter();
    const [countdown, setCountdown] = useState(10);
    const [shouldRedirect, setShouldRedirect] = useState(true);

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            router.push("/login");
        }
    }, [isAuthenticated, isLoading, router]);

    // Countdown timer for auto-redirect simulation
    useEffect(() => {
        if (!shouldRedirect || !isAuthenticated) return;

        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [shouldRedirect, isAuthenticated]);

    if (isLoading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </main>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative">
            {/* Theme toggle */}
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>

            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative z-10"
            >
                <Card className="w-full max-w-lg border-accent/30 bg-card/80 backdrop-blur-sm">
                    <CardHeader className="text-center pb-4">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                            className="mx-auto mb-4 h-20 w-20 rounded-full bg-accent/20 flex items-center justify-center"
                        >
                            <CheckCircle2 className="h-12 w-12 text-accent" />
                        </motion.div>
                        <CardTitle className="text-2xl font-bold tracking-tight text-accent">
                            Login Successful!
                        </CardTitle>
                        <CardDescription className="text-base">
                            Welcome back, <span className="font-medium text-foreground">{user?.name}</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* User info summary */}
                        <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center">
                                    <User className="h-5 w-5 text-accent" />
                                </div>
                                <div>
                                    <p className="font-medium">{user?.name}</p>
                                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                                </div>
                            </div>
                            {(user?.jobTitle || user?.department) && (
                                <p className="text-sm text-muted-foreground pl-13">
                                    {user?.jobTitle}{user?.jobTitle && user?.department ? " • " : ""}{user?.department}
                                </p>
                            )}
                        </div>

                        {/* Redirect info */}
                        <div className="text-center space-y-2">
                            {shouldRedirect && countdown > 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    Redirecting to Elysia in{" "}
                                    <span className="font-mono text-accent">{countdown}</span> seconds...
                                </p>
                            ) : shouldRedirect ? (
                                <p className="text-sm text-accent">Redirecting now...</p>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    Auto-redirect cancelled
                                </p>
                            )}

                            {shouldRedirect && countdown > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShouldRedirect(false)}
                                    className="text-xs"
                                >
                                    Cancel auto-redirect
                                </Button>
                            )}
                        </div>

                        {/* Action buttons */}
                        <div className="space-y-3">
                            <a
                                href="https://elysia.weaviate.io"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                            >
                                <Button variant="accent" className="w-full" size="lg">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Go to Elysia
                                </Button>
                            </a>

                            <div className="flex gap-2">
                                <Link href="/profile" className="flex-1">
                                    <Button variant="outline" className="w-full">
                                        View Profile
                                    </Button>
                                </Link>
                                <Button
                                    variant="ghost"
                                    className="flex-1"
                                    onClick={() => logout()}
                                >
                                    Sign Out
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Footer */}
            <footer className="absolute bottom-4 text-center text-xs text-muted-foreground">
                <p>Successfully authenticated via Microsoft Entra</p>
            </footer>
        </main>
    );
}
