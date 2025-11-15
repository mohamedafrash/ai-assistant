import { Document, Schema, Types, model } from "mongoose";

export interface IConversation extends Document {
    userId: Types.ObjectId;
    title: string;
    createdAt: Date;
    updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true },
);

const Conversation = model<IConversation>("Conversation", conversationSchema);

export default Conversation;
