"use client";

import { apiRequest } from "./api";

export interface FormulaSummary {
    id: string;
    name?: string;
    expression: string;
    lastResult?: unknown;
    variablesSnapshot?: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
}

export interface EvaluateFormulaPayload {
    expression: string;
    variables?: Record<string, unknown>;
    name?: string;
    formulaId?: string;
    persist?: boolean;
}

export interface EvaluateFormulaResponse {
    result: unknown;
    formula: FormulaSummary | null;
}

export async function evaluateFormula(
    payload: EvaluateFormulaPayload,
): Promise<EvaluateFormulaResponse> {
    return apiRequest<EvaluateFormulaResponse>("/api/formulas/evaluate", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}
