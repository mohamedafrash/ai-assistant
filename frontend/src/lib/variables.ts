"use client";

import { apiRequest, getApiBaseUrl } from "./api";

export interface VariableSummary {
    name: string;
    formulasCount: number;
    lastUsedAt: string | null;
    sampleValues: unknown[];
}

export interface VariableStats {
    totalVariables: number;
    totalFormulasWithVariables: number;
    topVariables: {
        name: string;
        formulasCount: number;
    }[];
}

export interface VariableDetailFormula {
    id: string;
    name?: string;
    expression: string;
    lastResult?: unknown;
    value: unknown;
    updatedAt?: string;
}

export interface VariableDetailResponse {
    name: string;
    formulasCount: number;
    lastUsedAt: string | null;
    distinctValuesCount: number;
    sampleValues: unknown[];
    formulas: VariableDetailFormula[];
}

export async function listVariables(): Promise<VariableSummary[]> {
    return apiRequest<VariableSummary[]>("/api/variables");
}

export async function getVariableStats(): Promise<VariableStats> {
    return apiRequest<VariableStats>("/api/variables/stats");
}

export async function getVariableDetail(
    name: string,
): Promise<VariableDetailResponse> {
    return apiRequest<VariableDetailResponse>(
        `/api/variables/${encodeURIComponent(name)}`,
    );
}

export function getVariablesExcelDownloadUrl(): string {
    return `${getApiBaseUrl()}/api/variables/export/excel`;
}

export function getVariablesPdfDownloadUrl(): string {
    return `${getApiBaseUrl()}/api/variables/export/pdf`;
}
