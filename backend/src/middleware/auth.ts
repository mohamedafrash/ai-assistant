import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
    userId: string;
}

export interface AuthRequest extends Request {
    userId?: string;
}

const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const token = header.split(" ")[1];

    try {
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not set");
        }

        const payload = jwt.verify(token, secret) as JwtPayload;

        req.userId = payload.userId;
        next();
    } catch {
        return res.status(401).json({ message: "Invalid token" });
    }
};

export default auth;
