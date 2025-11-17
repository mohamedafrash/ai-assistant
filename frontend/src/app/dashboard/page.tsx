"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getToken } from "@/lib/auth";
import {
    getVariableDetail,
    getVariableStats,
    getVariablesExcelDownloadUrl,
    getVariablesPdfDownloadUrl,
    listVariables,
    type VariableDetailResponse,
    type VariableStats,
    type VariableSummary,
} from "@/lib/variables";

export default function DashboardPage() {
    const router = useRouter();
    const [checking, setChecking] = React.useState(true);
    const [stats, setStats] = React.useState<VariableStats | null>(null);
    const [variables, setVariables] = React.useState<VariableSummary[]>([]);
    const [variablesLoading, setVariablesLoading] = React.useState(false);
    const [variablesError, setVariablesError] = React.useState<string | null>(null);
    const [selectedName, setSelectedName] = React.useState<string | null>(null);
    const [selectedVariable, setSelectedVariable] =
        React.useState<VariableDetailResponse | null>(null);
    const [detailLoading, setDetailLoading] = React.useState(false);
    const [detailError, setDetailError] = React.useState<string | null>(null);
    const [exporting, setExporting] = React.useState<"csv" | "pdf" | null>(null);
    const [exportError, setExportError] = React.useState<string | null>(null);

    React.useEffect(() => {
        const token = getToken();

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        setChecking(false);

        void loadVariables();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [router]);

    async function loadVariables() {
        setVariablesLoading(true);
        setVariablesError(null);

        try {
            const [statsResponse, variablesResponse] = await Promise.all([
                getVariableStats(),
                listVariables(),
            ]);

            setStats(statsResponse);
            setVariables(variablesResponse);

            if (variablesResponse.length > 0 && !selectedName) {
                const firstName = variablesResponse[0]?.name;
                if (firstName) {
                    void handleSelectVariable(firstName);
                }
            }
        } catch (error) {
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
            setVariablesError(message);
        } finally {
            setVariablesLoading(false);
        }
    }

    async function handleExport(kind: "csv" | "pdf") {
        const token = getToken();

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        setExportError(null);
        setExporting(kind);

        try {
            const url =
                kind === "csv"
                    ? getVariablesExcelDownloadUrl()
                    : getVariablesPdfDownloadUrl();

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const message = `Failed to export (${response.status})`;
                toast.error(message);
                setExportError(message);
                return;
            }

            const blob = await response.blob();
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = kind === "csv" ? "variables.csv" : "variables.pdf";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(downloadUrl);
            toast.success("Export started");
        } catch (error) {
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
            setExportError(message);
        } finally {
            setExporting(null);
        }
    }

    async function handleSelectVariable(name: string) {
        setSelectedName(name);
        setDetailError(null);
        setDetailLoading(true);

        try {
            const detail = await getVariableDetail(name);
            setSelectedVariable(detail);
        } catch (error) {
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
            setDetailError(message);
            setSelectedVariable(null);
        } finally {
            setDetailLoading(false);
        }
    }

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
                        formula calculations, then analyze your variables here.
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

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Variable overview</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-muted-foreground">
                        {variablesLoading && <p>Loading variable stats...</p>}
                        {!variablesLoading && stats && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span>Total distinct variables</span>
                                    <span className="font-medium text-foreground">
                                        {stats.totalVariables}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Formulas with variables</span>
                                    <span className="font-medium text-foreground">
                                        {stats.totalFormulasWithVariables}
                                    </span>
                                </div>
                            </div>
                        )}
                        {!variablesLoading && !stats && (
                            <p>No variable stats available yet.</p>
                        )}
                        {variablesError && (
                            <p className="text-[11px] text-red-600 dark:text-red-400">
                                {variablesError}
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card className="animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Top variables</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-muted-foreground">
                        {stats && stats.topVariables.length > 0 ? (
                            <ul className="space-y-1">
                                {stats.topVariables.map((variable) => (
                                    <li
                                        key={variable.name}
                                        className="flex items-center justify-between"
                                    >
                                        <span className="font-medium text-foreground">
                                            {variable.name}
                                        </span>
                                        <span>
                                            {variable.formulasCount} formula
                                            {variable.formulasCount === 1 ? "" : "s"}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p>No frequently used variables yet.</p>
                        )}
                    </CardContent>
                </Card>

                <Card className="animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Export variables</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-muted-foreground">
                        <p>Download your variable summary for further analysis.</p>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                className="h-8 px-3 text-xs"
                                onClick={() => void handleExport("csv")}
                                loading={exporting === "csv"}
                            >
                                Export CSV (Excel)
                            </Button>
                            <Button
                                variant="outline"
                                className="h-8 px-3 text-xs"
                                onClick={() => void handleExport("pdf")}
                                loading={exporting === "pdf"}
                            >
                                Export PDF
                            </Button>
                        </div>
                        {exportError && (
                            <p className="text-[11px] text-red-600 dark:text-red-400">
                                {exportError}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card className="w-full animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                        Variable analysis dashboard
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 pt-1 text-xs">
                    <div className="flex flex-col gap-3 md:flex-row">
                        <div className="w-full md:w-64 md:flex-shrink-0">
                            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                                Variables
                            </div>
                            {variablesLoading && (
                                <p className="text-muted-foreground">Loading variables...</p>
                            )}
                            {!variablesLoading && variables.length === 0 && (
                                <p className="text-muted-foreground">
                                    No variables captured yet. Evaluate formulas with variables in
                                    the workspace to see them here.
                                </p>
                            )}
                            <div className="flex max-h-[360px] flex-col gap-1 overflow-y-auto pr-1">
                                {variables.map((variable) => {
                                    const isActive = selectedName === variable.name;
                                    return (
                                        <button
                                            key={variable.name}
                                            type="button"
                                            onClick={() => handleSelectVariable(variable.name)}
                                            className={
                                                "flex w-full flex-col rounded-md border px-2 py-2 text-left transition-soft hover:bg-zinc-50 dark:hover:bg-zinc-900" +
                                                (isActive
                                                    ? " border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                                                    : " border-zinc-200 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300")
                                            }
                                        >
                                            <span className="text-[11px] font-medium">
                                                {variable.name}
                                            </span>
                                            <span className="mt-1 text-[10px] text-muted-foreground">
                                                {variable.formulasCount} formula
                                                {variable.formulasCount === 1 ? "" : "s"}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="flex-1">
                            <div className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                                Details
                            </div>
                            {detailLoading && (
                                <p className="text-muted-foreground">
                                    Loading variable details...
                                </p>
                            )}
                            {detailError && (
                                <p className="text-[11px] text-red-600 dark:text-red-400">
                                    {detailError}
                                </p>
                            )}
                            {!detailLoading && !detailError && selectedVariable && (
                                <div className="space-y-3">
                                    <div className="rounded-lg border border-zinc-200 bg-zinc-50/90 p-3 text-xs text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-50">
                                        <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                                            Summary
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between">
                                                <span>Name</span>
                                                <span className="font-medium">
                                                    {selectedVariable.name}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span>Formulas using this variable</span>
                                                <span className="font-medium">
                                                    {selectedVariable.formulasCount}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span>Distinct values</span>
                                                <span className="font-medium">
                                                    {selectedVariable.distinctValuesCount}
                                                </span>
                                            </div>
                                            <div className="mt-1">
                                                <div className="mb-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
                                                    Sample values
                                                </div>
                                                {selectedVariable.sampleValues.length > 0 ? (
                                                    <pre className="whitespace-pre-wrap text-[11px]">
                                                        {JSON.stringify(
                                                            selectedVariable.sampleValues,
                                                            null,
                                                            2,
                                                        )}
                                                    </pre>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        No sample values recorded.
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                            Recent formulas using this variable
                                        </div>
                                        <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto pr-1">
                                            {selectedVariable.formulas.map((formula) => (
                                                <div
                                                    key={formula.id}
                                                    className="rounded-md border border-zinc-200 bg-background p-2 text-xs shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                                                >
                                                    <div className="mb-1 flex items-center justify-between">
                                                        <span className="font-medium">
                                                            {formula.name || "Untitled formula"}
                                                        </span>
                                                        {formula.updatedAt && (
                                                            <span className="text-[10px] text-muted-foreground">
                                                                {new Date(
                                                                    formula.updatedAt,
                                                                ).toLocaleString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mb-1 text-[11px] text-muted-foreground">
                                                        {formula.expression}
                                                    </div>
                                                    <div className="text-[11px]">
                                                        <span className="text-muted-foreground">
                                                            Value:
                                                        </span>{" "}
                                                        <span>
                                                            {JSON.stringify(formula.value)}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {!detailLoading &&
                                !detailError &&
                                !selectedVariable &&
                                variables.length > 0 && (
                                    <p className="text-muted-foreground">
                                        Select a variable on the left to see its details.
                                    </p>
                                )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
