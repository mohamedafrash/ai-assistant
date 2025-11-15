"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getToken, clearToken } from "@/lib/auth";

export function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [hasToken, setHasToken] = React.useState(false);

    React.useEffect(() => {
        setHasToken(!!getToken());

        const handler = () => {
            setHasToken(!!getToken());
        };

        window.addEventListener("ai-auth-changed", handler);
        return () => window.removeEventListener("ai-auth-changed", handler);
    }, []);

    const handleLogin = () => {
        router.push("/auth/login");
    };

    const handleLogout = () => {
        clearToken();
        router.push("/auth/login");
    };

    return (
        <header className="border-b border-zinc-200 bg-white/80 px-4 py-3 backdrop-blur transition-soft dark:border-zinc-800 dark:bg-zinc-950/80">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
                <span className="text-sm font-semibold tracking-tight transition-soft hover:opacity-80">
                    AI Assistant
                </span>
                <div className="flex items-center gap-4">
                    <nav className="hidden gap-4 text-xs font-medium md:flex">
                        <Link
                            href="/chat"
                            className={`cursor-pointer transition-soft hover:text-foreground/80 hover:-translate-y-px ${pathname === "/chat" ? "text-foreground" : "text-zinc-600 dark:text-zinc-400"}`}
                        >
                            Chat
                        </Link>
                        <Link
                            href="/workspace"
                            className={`cursor-pointer transition-soft hover:text-foreground/80 hover:-translate-y-px ${pathname === "/workspace" ? "text-foreground" : "text-zinc-600 dark:text-zinc-400"}`}
                        >
                            Workspace
                        </Link>
                        <Link
                            href="/dashboard"
                            className={`cursor-pointer transition-soft hover:text-foreground/80 hover:-translate-y-px ${pathname === "/dashboard" ? "text-foreground" : "text-zinc-600 dark:text-zinc-400"}`}
                        >
                            Dashboard
                        </Link>
                    </nav>
                    {hasToken ? (
                        <Button
                            variant="ghost"
                            className="h-8 px-3 text-xs transition-soft"
                            onClick={handleLogout}
                        >
                            Logout
                        </Button>
                    ) : (
                        <Button
                            variant="outline"
                            className="h-8 px-3 text-xs transition-soft"
                            onClick={handleLogin}
                        >
                            Login
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}
