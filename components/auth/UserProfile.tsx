"use client";

import { User, Mail, Briefcase, Building, LogOut, KeyRound } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

export function UserProfile() {
    const { user, logout, isLoading } = useAuth();

    if (isLoading || !user) {
        return (
            <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                    <div className="animate-pulse space-y-4">
                        <div className="h-16 w-16 rounded-full bg-muted mx-auto" />
                        <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
                        <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <Card className="w-full max-w-md border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader className="text-center pb-2">
                    <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-accent/20 flex items-center justify-center">
                        <User className="h-10 w-10 text-accent" />
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight">
                        {user.name}
                    </CardTitle>
                    <CardDescription>Profile Information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                            <Mail className="h-5 w-5 text-accent" />
                            <div>
                                <p className="text-xs text-muted-foreground">Email</p>
                                <p className="text-sm font-medium">{user.email}</p>
                            </div>
                        </div>

                        {user.jobTitle && (
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Briefcase className="h-5 w-5 text-accent" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Job Title</p>
                                    <p className="text-sm font-medium">{user.jobTitle}</p>
                                </div>
                            </div>
                        )}

                        {user.department && (
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Building className="h-5 w-5 text-accent" />
                                <div>
                                    <p className="text-xs text-muted-foreground">Department</p>
                                    <p className="text-sm font-medium">{user.department}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="pt-4 space-y-2">
                        <Link href="/profile" className="block">
                            <Button variant="outline" className="w-full">
                                <KeyRound className="mr-2 h-4 w-4" />
                                Change Password
                            </Button>
                        </Link>

                        <Button
                            variant="destructive"
                            className="w-full"
                            onClick={() => logout()}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign Out
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
