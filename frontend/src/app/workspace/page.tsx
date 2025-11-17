"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { getToken } from "@/lib/auth";
import { evaluateFormula } from "@/lib/formulas";

export default function WorkspacePage() {
    const router = useRouter();
    const [checking, setChecking] = React.useState(true);
    const [expression, setExpression] = React.useState("");
    const [variablesText, setVariablesText] = React.useState("");
    const [formulaName, setFormulaName] = React.useState("");
    const [persistFormula, setPersistFormula] = React.useState(true);
    const [formulaResult, setFormulaResult] = React.useState<unknown>(null);
    const [formulaError, setFormulaError] = React.useState<string | null>(null);
    const [formulaLoading, setFormulaLoading] = React.useState(false);

    React.useEffect(() => {
        const token = getToken();

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        setChecking(false);
    }, [router]);

    async function handleEvaluateFormula(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        if (!expression.trim()) return;

        setFormulaError(null);
        setFormulaLoading(true);

        let variables: Record<string, unknown> | undefined;

        if (variablesText.trim()) {
            try {
                variables = JSON.parse(variablesText) as Record<string, unknown>;
            } catch {
                setFormulaError("Variables must be valid JSON");
                toast.error("Variables must be valid JSON");
                setFormulaLoading(false);
                return;
            }
        }

        try {
            const response = await evaluateFormula({
                expression,
                variables,
                name: formulaName || undefined,
                persist: persistFormula,
            });

            setFormulaResult(response.result);
            toast.success("Formula evaluated");
        } catch (error) {
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
            setFormulaError(message);
        } finally {
            setFormulaLoading(false);
        }
    }

    if (checking) {
        return (
            <div className="flex w-full justify-center py-10 text-sm text-muted-foreground">
                Loading workspace...
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-4">
            <Card className="w-full animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Formula workspace</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Define an expression, pass variables as JSON, and optionally save it
                        for later.
                    </p>
                </CardHeader>
                <CardContent className="space-y-5 text-sm">
                    <form onSubmit={handleEvaluateFormula} className="space-y-3">
                        <div className="space-y-1">
                            <Label htmlFor="expression" className="text-xs">
                                Expression
                            </Label>
                            <Input
                                id="expression"
                                value={expression}
                                onChange={(event) => setExpression(event.target.value)}
                                placeholder="e.g. 2 * (a + b) / 3"
                                className="text-xs"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="variables" className="text-xs">
                                Variables JSON
                            </Label>
                            <textarea
                                id="variables"
                                value={variablesText}
                                onChange={(event) => setVariablesText(event.target.value)}
                                placeholder='e.g. {"a": 10, "b": 5}'
                                className="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                        </div>
                        <div className="flex flex-col gap-2 md:flex-row">
                            <div className="flex-1 space-y-1">
                                <Label htmlFor="name" className="text-xs">
                                    Name (optional)
                                </Label>
                                <Input
                                    id="name"
                                    value={formulaName}
                                    onChange={(event) => setFormulaName(event.target.value)}
                                    placeholder="e.g. Weighted average"
                                    className="text-xs"
                                />
                            </div>
                            <label className="mt-5 flex items-center gap-2 text-xs text-muted-foreground md:mt-6">
                                <input
                                    type="checkbox"
                                    checked={persistFormula}
                                    onChange={(event) => setPersistFormula(event.target.checked)}
                                    className="h-3 w-3 rounded border-zinc-300 text-zinc-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-50"
                                />
                                Persist formula
                            </label>
                        </div>
                        <Button
                            type="submit"
                            className="mt-1 h-9 px-4 text-xs"
                            loading={formulaLoading}
                        >
                            Evaluate
                        </Button>
                    </form>
                    {formulaError && (
                        <p className="text-xs text-red-600 dark:text-red-400">
                            {formulaError}
                        </p>
                    )}
                    {formulaResult !== null && !formulaError && (
                        <div className="rounded-lg border border-zinc-200 bg-zinc-50/90 p-3 text-xs text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50">
                            <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                                Result
                            </div>
                            <pre className="whitespace-pre-wrap text-xs">
                                {JSON.stringify(formulaResult, null, 2)}
                            </pre>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
