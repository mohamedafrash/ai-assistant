"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { login, signup } from "@/lib/auth";

interface AuthFormProps {
    mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
    const router = useRouter();
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [name, setName] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const isSignup = mode === "signup";

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setLoading(true);

        try {
            if (isSignup) {
                await signup({ email, password, name: name || undefined });
                toast.success("Account created");
            } else {
                await login({ email, password });
                toast.success("Signed in");
            }

            router.push("/chat");
        } catch (err) {
            const message =
                typeof err === "object" && err && "message" in err
                    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (err as any).message
                    : "Something went wrong";
            toast.error(message);
            setError(message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Card className="animate-soft-pop transition-soft shadow-sm border border-zinc-200/80 bg-card/80 backdrop-blur-sm dark:border-zinc-800/80">
            <CardHeader className="space-y-1">
                <CardTitle className="text-lg font-semibold">
                    {isSignup ? "Create your account" : "Sign in to your account"}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                    {isSignup
                        ? "Set up your workspace to start chatting with the AI assistant."
                        : "Sign in to continue where you left off with your conversations."}
                </p>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {isSignup && (
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                className="transition-soft"
                                autoComplete="name"
                            />
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            autoComplete="email"
                            className="transition-soft"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            className="transition-soft"
                        />
                    </div>
                    {error && (
                        <p className="animate-soft-fade-in text-sm text-red-600 dark:text-red-400">
                            {error}
                        </p>
                    )}
                    <Button
                        type="submit"
                        className="w-full transition-soft shadow-sm hover:shadow-md active:scale-[0.99]"
                        loading={loading}
                    >
                        {isSignup ? "Sign up" : "Sign in"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
