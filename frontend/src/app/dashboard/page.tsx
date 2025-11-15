"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getToken } from "@/lib/auth";

export default function DashboardPage() {
    const router = useRouter();
    const [checking, setChecking] = React.useState(true);

    React.useEffect(() => {
        const token = getToken();

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        setChecking(false);
    }, [router]);

    if (checking) {
        return (
            <div className="flex w-full justify-center py-10 text-sm text-muted-foreground">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-4">
            <Card className="animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-sm backdrop-blur-sm dark:border-zinc-800/80">
                <CardHeader>
                    <CardTitle>Dashboard</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <p>
                        You&apos;re signed in. This dashboard will become the home for your AI
                        chat, formula workspace, and variable insights.
                    </p>
                    <p>
                        For now, it&apos;s a simple starting point. In later phases, we&apos;ll add
                        sections for recent conversations, favorite formulas, and key
                        metrics.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
