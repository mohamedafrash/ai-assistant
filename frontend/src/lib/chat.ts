"use client";

import { apiRequest } from "./api";

export type ChatMessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
    id: string;
    role: ChatMessageRole;
    content: string;
    createdAt: string;
}

export interface ChatResponse {
    conversationId: string;
    title: string;
    messages: ChatMessage[];
}

export interface ConversationSummary {
    id: string;
    title: string;
    updatedAt: string;
}

export async function sendChatMessage(payload: {
    conversationId?: string;
    message: string;
}): Promise<ChatResponse> {
    return apiRequest<ChatResponse>("/api/chat", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export async function listConversations(): Promise<ConversationSummary[]> {
    return apiRequest<ConversationSummary[]>("/api/chat/conversations");
}

export async function loadConversation(
    conversationId: string,
): Promise<ChatResponse> {
    return apiRequest<ChatResponse>(`/api/chat/${conversationId}`);
}
