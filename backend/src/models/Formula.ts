import { Document, Schema, Types, model } from "mongoose";

export interface IFormula extends Document {
    userId: Types.ObjectId;
    name?: string;
    expression: string;
    lastResult?: unknown;
    variablesSnapshot?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}

const formulaSchema = new Schema<IFormula>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        name: {
            type: String,
            trim: true,
        },
        expression: {
            type: String,
            required: true,
            trim: true,
        },
        lastResult: {
            type: Schema.Types.Mixed,
        },
        variablesSnapshot: {
            type: Schema.Types.Mixed,
        },
    },
    { timestamps: true },
);

const Formula = model<IFormula>("Formula", formulaSchema);

export default Formula;
