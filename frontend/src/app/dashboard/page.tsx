"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

    const handleGoToChat = () => {
        router.push("/chat");
    };

    const handleGoToWorkspace = () => {
        router.push("/workspace");
    };

    return (
        <div className="flex w-full flex-col gap-4">
            <Card className="w-full animate-soft-pop transition-soft border border-dashed border-zinc-300 bg-white/70 shadow-sm backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/70">
                <CardHeader>
                    <CardTitle className="text-base">
                        Welcome to your AI workspace
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <p>
                        Use chat for free-form conversations and the workspace for precise
                        formula calculations.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Button
                            className="h-8 px-3 text-xs"
                            onClick={handleGoToChat}
                        >
                            Go to chat
                        </Button>
                        <Button
                            variant="outline"
                            className="h-8 px-3 text-xs"
                            onClick={handleGoToWorkspace}
                        >
                            Open workspace
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
