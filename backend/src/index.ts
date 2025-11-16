import "dotenv/config";

import cors, { CorsOptions } from "cors";
import express, { NextFunction, Request, Response } from "express";
import morgan from "morgan";

import connectDB from "./config/db";
import authRoutes from "./routes/auth";
import chatRoutes from "./routes/chat";
import formulasRoutes from "./routes/formulas";
import variablesRoutes from "./routes/variables";

const app = express();

const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;

connectDB();

const corsOptions: CorsOptions = {
    origin: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN
            .split(",")
            .map((origin: string) => origin.trim())
        : true,
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/formulas", formulasRoutes);
app.use("/api/variables", variablesRoutes);

app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
        console.error(err);
        res.status(500).json({
            message: "Internal server error",
        });
    },
);

app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
});
