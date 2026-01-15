"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isAuthenticated && !isLoading) {
            router.push("/success");
        }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </main>
        );
    }

    return (
        <main className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative">
            {/* Theme toggle in top right */}
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>

            {/* Background gradient effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent pointer-events-none" />

            {/* Login form */}
            <div className="relative z-10">
                <LoginForm />
            </div>

            {/* Footer */}
            <footer className="absolute bottom-4 text-center text-xs text-muted-foreground">
                <p>Powered by Microsoft Entra Authentication</p>
            </footer>
        </main>
    );
}
