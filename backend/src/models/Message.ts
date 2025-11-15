import { Document, Schema, Types, model } from "mongoose";

export type MessageRole = "user" | "assistant" | "system";

export interface IMessage extends Document {
    conversationId: Types.ObjectId;
    userId: Types.ObjectId;
    role: MessageRole;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
    {
        conversationId: {
            type: Schema.Types.ObjectId,
            ref: "Conversation",
            required: true,
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        role: {
            type: String,
            enum: ["user", "assistant", "system"],
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true },
);

const Message = model<IMessage>("Message", messageSchema);

export default Message;
