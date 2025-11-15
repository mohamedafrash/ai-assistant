import { NextFunction, Response, Router } from "express";

import auth, { AuthRequest } from "../middleware/auth";
import Conversation from "../models/Conversation";
import Message from "../models/Message";

const router = Router();

interface ChatBody {
    conversationId?: string;
    message?: string;
}

router.get(
    "/conversations",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const conversations = await Conversation.find({ userId })
                .sort({ updatedAt: -1 })
                .lean();

            return res.json(
                conversations.map((conversation) => ({
                    id: conversation._id,
                    title: conversation.title,
                    updatedAt: conversation.updatedAt,
                })),
            );
        } catch (error) {
            next(error);
        }
    },
);

router.get(
    "/:conversationId",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { conversationId } = req.params as { conversationId: string };

            const conversation = await Conversation.findOne({
                _id: conversationId,
                userId,
            });

            if (!conversation) {
                return res.status(404).json({ message: "Conversation not found" });
            }

            const messages = await Message.find({
                conversationId: conversation.id,
            })
                .sort({ createdAt: 1 })
                .lean();

            return res.json({
                conversationId: conversation.id,
                title: conversation.title,
                messages: messages.map((m) => ({
                    id: m._id,
                    role: m.role,
                    content: m.content,
                    createdAt: m.createdAt,
                })),
            });
        } catch (error) {
            next(error);
        }
    },
);

router.post(
    "/",
    auth,
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.userId;

            if (!userId) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const { conversationId, message } = req.body as ChatBody;

            if (!message) {
                return res.status(400).json({ message: "Message is required" });
            }

            if (!process.env.OPENAI_API_KEY) {
                return res.status(500).json({ message: "OPENAI_API_KEY is not set" });
            }

            let conversation = null;

            if (conversationId) {
                conversation = await Conversation.findOne({
                    _id: conversationId,
                    userId,
                });

                if (!conversation) {
                    return res
                        .status(404)
                        .json({ message: "Conversation not found" });
                }
            } else {
                const title =
                    message.length > 60 ? `${message.slice(0, 57)}...` : message;

                conversation = await Conversation.create({
                    userId,
                    title,
                });
            }

            const conversationObjectId = conversation.id;

            await Message.create({
                conversationId: conversationObjectId,
                userId,
                role: "user",
                content: message,
            });

            const history = await Message.find({
                conversationId: conversationObjectId,
            })
                .sort({ createdAt: 1 })
                .lean();

            const messagesForOpenAI = history.map((m) => ({
                role:
                    m.role === "assistant" || m.role === "system"
                        ? m.role
                        : "user",
                content: m.content,
            }));

            const completionResponse = await fetch(
                "https://api.openai.com/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: process.env.OPENAI_MODEL || "gpt-5-nano",
                        messages: messagesForOpenAI,
                    }),
                },
            );

            if (!completionResponse.ok) {
                const errorText = await completionResponse.text();
                return res.status(502).json({
                    message: "Failed to call OpenAI",
                    details: errorText,
                });
            }

            const completionData = (await completionResponse.json()) as {
                choices?: { message?: { content?: string } }[];
            };

            const assistantContent =
                completionData.choices?.[0]?.message?.content ?? "";

            await Message.create({
                conversationId: conversationObjectId,
                userId,
                role: "assistant",
                content: assistantContent,
            });

            const messages = await Message.find({
                conversationId: conversationObjectId,
            })
                .sort({ createdAt: 1 })
                .lean();

            return res.json({
                conversationId: conversationObjectId,
                title: conversation.title,
                messages: messages.map((m) => ({
                    id: m._id,
                    role: m.role,
                    content: m.content,
                    createdAt: m.createdAt,
                })),
            });
        } catch (error) {
            next(error);
        }
    },
);

export default router;
