import { NextFunction, Request, Response, Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User";

const router = Router();

interface JwtPayload {
    userId: string;
}

const createToken = (userId: string): string => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not set");
    }

    const payload: JwtPayload = { userId };

    return jwt.sign(payload, secret, { expiresIn: "7d" });
};

interface SignupBody {
    email: string;
    password: string;
    name?: string;
}

interface LoginBody {
    email: string;
    password: string;
}

router.post(
    "/signup",
    async (
        req: Request<unknown, unknown, SignupBody>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const { email, password, name } = req.body;

            if (!email || !password) {
                return res
                    .status(400)
                    .json({ message: "Email and password are required" });
            }

            const existing = await User.findOne({ email });

            if (existing) {
                return res.status(409).json({ message: "Email already in use" });
            }

            const passwordHash = await bcrypt.hash(password, 10);

            const user = await User.create({
                email,
                passwordHash,
                name,
            });

            const token = createToken(user.id);

            return res.status(201).json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                },
            });
        } catch (error) {
            next(error);
        }
    },
);

router.post(
    "/login",
    async (
        req: Request<unknown, unknown, LoginBody>,
        res: Response,
        next: NextFunction,
    ) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res
                    .status(400)
                    .json({ message: "Email and password are required" });
            }

            const user = await User.findOne({ email });

            if (!user) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            const valid = await user.comparePassword(password);

            if (!valid) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            const token = createToken(user.id);

            return res.json({
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                },
            });
        } catch (error) {
            next(error);
        }
    },
);

export default router;
