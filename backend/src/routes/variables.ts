import { NextFunction, Response, Router } from "express";
import PDFDocument from "pdfkit";

import auth, { AuthRequest } from "../middleware/auth";
import Formula from "../models/Formula";

const router = Router();

interface VariableAggregation {
    name: string;
    formulasCount: number;
    lastUsedAt: Date | null;
    sampleValues: unknown[];
}

interface VariableStatsInternal {
    variables: VariableAggregation[];
    totalFormulasWithVariables: number;
}

async function aggregateVariablesForUser(userId: string): Promise<VariableStatsInternal> {
    const formulas = await Formula.find({ userId }).lean();

    const variablesMap = new Map<string, VariableAggregation>();
    let totalFormulasWithVariables = 0;

    for (const formula of formulas as unknown as {
        variablesSnapshot?: Record<string, unknown> | null;
        updatedAt?: Date;
        createdAt?: Date;
    }[]) {
        const snapshot = formula.variablesSnapshot ?? {};
        const entries = Object.entries(snapshot);

        if (entries.length === 0) {
            continue;
        }

        totalFormulasWithVariables += 1;

        const updatedAt = formula.updatedAt ?? formula.createdAt ?? new Date();

        for (const [name, value] of entries) {
            const existing =
                variablesMap.get(name) ?? {
                    name,
                    formulasCount: 0,
                    lastUsedAt: null as Date | null,
                    sampleValues: [] as unknown[],
                };

            existing.formulasCount += 1;

            if (!existing.lastUsedAt || updatedAt > existing.lastUsedAt) {
                existing.lastUsedAt = updatedAt;
            }

            const serialized = JSON.stringify(value);
            const hasValue = existing.sampleValues.some(
                (v) => JSON.stringify(v) === serialized,
            );

            if (!hasValue && existing.sampleValues.length < 3) {
                existing.sampleValues.push(value);
            }

            variablesMap.set(name, existing);
        }
    }

    const variables = Array.from(variablesMap.values()).sort(
        (a, b) => b.formulasCount - a.formulasCount,
    );

    return {
        variables,
        totalFormulasWithVariables,
    };
}

router.get(
    "/",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { variables } = await aggregateVariablesForUser(userId);

            return res.json(
                variables.map((variable) => ({
                    name: variable.name,
                    formulasCount: variable.formulasCount,
                    lastUsedAt: variable.lastUsedAt
                        ? variable.lastUsedAt.toISOString()
                        : null,
                    sampleValues: variable.sampleValues,
                })),
            );
        } catch (error) {
            next(error);
        }
    },
);

router.get(
    "/stats",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { variables, totalFormulasWithVariables } =
                await aggregateVariablesForUser(userId);

            const totalVariables = variables.length;
            const topVariables = variables.slice(0, 5).map((variable) => ({
                name: variable.name,
                formulasCount: variable.formulasCount,
            }));

            return res.json({
                totalVariables,
                totalFormulasWithVariables,
                topVariables,
            });
        } catch (error) {
            next(error);
        }
    },
);

router.get(
    "/export/excel",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { variables } = await aggregateVariablesForUser(userId);

            if (variables.length === 0) {
                return res
                    .status(400)
                    .json({ message: "No variable data available to export" });
            }

            let csv = "Variable,FormulasCount,LastUsedAt,SampleValues\n";

            for (const variable of variables) {
                const lastUsedAt = variable.lastUsedAt
                    ? variable.lastUsedAt.toISOString()
                    : "";
                const sampleValues = variable.sampleValues
                    .map((value) => JSON.stringify(value))
                    .join(" | ");

                const row = [
                    variable.name,
                    variable.formulasCount.toString(),
                    lastUsedAt,
                    sampleValues,
                ]
                    .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                    .join(",");

                csv += `${row}\n`;
            }

            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader(
                "Content-Disposition",
                'attachment; filename="variables.csv"',
            );

            return res.send(csv);
        } catch (error) {
            next(error);
        }
    },
);

router.get(
    "/export/pdf",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { variables } = await aggregateVariablesForUser(userId);

            if (variables.length === 0) {
                return res
                    .status(400)
                    .json({ message: "No variable data available to export" });
            }

            res.setHeader("Content-Type", "application/pdf");
            res.setHeader(
                "Content-Disposition",
                'attachment; filename="variables.pdf"',
            );

            const doc = new PDFDocument({ margin: 50 });

            doc.pipe(res);

            doc.fontSize(18).text("Variable summary", { align: "left" });
            doc.moveDown();

            for (const variable of variables) {
                const lastUsedAt = variable.lastUsedAt
                    ? variable.lastUsedAt.toISOString()
                    : "n/a";

                doc
                    .fontSize(12)
                    .text(
                        `${variable.name}  ${variable.formulasCount} formula(s), last used: ${lastUsedAt}`,
                    );

                if (variable.sampleValues.length > 0) {
                    doc
                        .fontSize(10)
                        .fillColor("#555555")
                        .text(
                            `Sample values: ${variable.sampleValues
                                .map((value) => JSON.stringify(value))
                                .join(", ")}`,
                        )
                        .fillColor("#000000");
                }

                doc.moveDown();
            }

            doc.end();
        } catch (error) {
            next(error);
        }
    },
);

router.get(
    "/:name",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { name } = req.params as { name: string };

            const formulas = await Formula.find({
                userId,
                [`variablesSnapshot.${name}`]: { $exists: true },
            }).lean();

            if (!formulas.length) {
                return res.status(404).json({ message: "Variable not found" });
            }

            const formulasForResponse = formulas.map(
                (formula: {
                    _id: unknown;
                    name?: string;
                    expression: string;
                    variablesSnapshot?: Record<string, unknown> | null;
                    lastResult?: unknown;
                    updatedAt?: Date;
                    createdAt?: Date;
                }) => {
                    const snapshot = formula.variablesSnapshot ?? {};
                    const value = snapshot[name];

                    const updatedAt = formula.updatedAt ?? formula.createdAt;

                    return {
                        id: String(formula._id),
                        name: formula.name,
                        expression: formula.expression,
                        lastResult: formula.lastResult,
                        value,
                        updatedAt: updatedAt ? updatedAt.toISOString() : undefined,
                    };
                },
            );

            const formulasCount = formulasForResponse.length;

            let lastUsedAt: Date | null = null;
            const distinctValues = new Map<string, unknown>();

            for (const formula of formulasForResponse) {
                if (formula.updatedAt) {
                    const date = new Date(formula.updatedAt);
                    if (!lastUsedAt || date > lastUsedAt) {
                        lastUsedAt = date;
                    }
                }

                const serialized = JSON.stringify(formula.value);
                if (!distinctValues.has(serialized)) {
                    distinctValues.set(serialized, formula.value);
                }
            }

            const sampleValues = Array.from(distinctValues.values()).slice(0, 5);

            return res.json({
                name,
                formulasCount,
                lastUsedAt: lastUsedAt ? lastUsedAt.toISOString() : null,
                distinctValuesCount: distinctValues.size,
                sampleValues,
                formulas: formulasForResponse,
            });
        } catch (error) {
            next(error);
        }
    },
);

export default router;
