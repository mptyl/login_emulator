"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserProfile } from "@/components/auth/UserProfile";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/context/AuthContext";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ProfilePage() {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            router.push("/login");
        }
    }, [isAuthenticated, isLoading, router]);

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
        <main className="min-h-screen bg-background p-4 relative">
            {/* Header */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                <Link href="/success">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                </Link>
                <ThemeToggle />
            </div>

            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent pointer-events-none" />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen gap-6 pt-16">
                <UserProfile />
                <ChangePasswordForm />
            </div>
        </main>
    );
}
