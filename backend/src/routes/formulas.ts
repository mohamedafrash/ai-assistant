import { NextFunction, Response, Router } from "express";
import { evaluate } from "mathjs";

import auth, { AuthRequest } from "../middleware/auth";
import Formula from "../models/Formula";

const router = Router();

interface EvaluateBody {
    expression?: string;
    variables?: Record<string, unknown>;
    name?: string;
    formulaId?: string;
    persist?: boolean;
}

router.post(
    "/evaluate",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { expression, variables, name, formulaId, persist } =
                req.body as EvaluateBody;

            if (!expression) {
                return res.status(400).json({ message: "Expression is required" });
            }

            let result: unknown;

            try {
                result = evaluate(expression, variables ?? {});
            } catch (error) {
                const message =
                    error instanceof Error ? error.message : "Invalid expression";

                return res.status(400).json({
                    message: "Invalid expression",
                    details: message,
                });
            }

            let formulaDoc = null;

            if (persist) {
                if (formulaId) {
                    formulaDoc = await Formula.findOneAndUpdate(
                        {
                            _id: formulaId,
                            userId,
                        },
                        {
                            expression,
                            lastResult: result,
                            variablesSnapshot: variables ?? {},
                            ...(name ? { name } : {}),
                        },
                        { new: true },
                    );
                } else {
                    formulaDoc = await Formula.create({
                        userId,
                        expression,
                        lastResult: result,
                        variablesSnapshot: variables ?? {},
                        name,
                    });
                }
            }

            return res.json({
                result,
                formula: formulaDoc
                    ? {
                        id: formulaDoc.id,
                        name: formulaDoc.name,
                        expression: formulaDoc.expression,
                        lastResult: formulaDoc.lastResult,
                        variablesSnapshot: formulaDoc.variablesSnapshot,
                        createdAt: formulaDoc.createdAt,
                        updatedAt: formulaDoc.updatedAt,
                    }
                    : null,
            });
        } catch (error) {
            next(error);
        }
    },
);

export default router;
