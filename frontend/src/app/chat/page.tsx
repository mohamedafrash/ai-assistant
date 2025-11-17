"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { getToken } from "@/lib/auth";
import type { ChatMessage, ConversationSummary } from "@/lib/chat";
import { listConversations, loadConversation, sendChatMessage } from "@/lib/chat";

export default function ChatPage() {
    const router = useRouter();
    const [checking, setChecking] = React.useState(true);
    const [conversationId, setConversationId] = React.useState<string | undefined>(
        undefined,
    );
    const [messages, setMessages] = React.useState<ChatMessage[]>([]);
    const [chatTitle, setChatTitle] = React.useState<string>("New conversation");
    const [chatInput, setChatInput] = React.useState("");
    const [chatLoading, setChatLoading] = React.useState(false);
    const [chatError, setChatError] = React.useState<string | null>(null);
    const [conversations, setConversations] = React.useState<ConversationSummary[]>(
        [],
    );
    const [conversationsLoading, setConversationsLoading] = React.useState(false);

    React.useEffect(() => {
        const token = getToken();

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        setChecking(false);

        void refreshConversations();
    }, [router]);

    async function refreshConversations() {
        setConversationsLoading(true);

        try {
            const data = await listConversations();
            setConversations(data);
        } catch (error) {
            console.error(error);
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
        } finally {
            setConversationsLoading(false);
        }
    }

    async function handleSelectConversation(id: string) {
        setChatError(null);
        setChatLoading(true);

        try {
            const thread = await loadConversation(id);
            setConversationId(thread.conversationId);
            setMessages(thread.messages);
            setChatTitle(thread.title);
        } catch (error) {
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
            setChatError(message);
        } finally {
            setChatLoading(false);
        }
    }

    function handleNewConversation() {
        setConversationId(undefined);
        setMessages([]);
        setChatTitle("New conversation");
        setChatError(null);
    }

    async function handleSendMessage(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!chatInput.trim()) return;

        setChatError(null);
        setChatLoading(true);

        try {
            const response = await sendChatMessage({
                conversationId,
                message: chatInput,
            });

            setConversationId(response.conversationId);
            setMessages(response.messages);
            setChatTitle(response.title);
            setChatInput("");
            void refreshConversations();
        } catch (error) {
            const message =
                typeof error === "object" && error && "message" in error
                    ? (error as { message?: string }).message ?? "Something went wrong"
                    : "Something went wrong";
            toast.error(message);
            setChatError(message);
        } finally {
            setChatLoading(false);
        }
    }

    if (checking) {
        return (
            <div className="flex w-full justify-center py-10 text-sm text-muted-foreground">
                Loading chat...
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-4 md:flex-row">
            <Card className="w-full md:w-64 md:flex-shrink-0 animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Recent chats</CardTitle>
                    <div className="mt-2 flex gap-2">
                        <Button
                            className="h-8 flex-1 px-3 text-xs"
                            variant="secondary"
                            onClick={handleNewConversation}
                        >
                            New chat
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                    {conversationsLoading && (
                        <p className="text-muted-foreground">Loading conversations...</p>
                    )}
                    {!conversationsLoading && conversations.length === 0 && (
                        <p className="text-muted-foreground">
                            No chats yet. Start a new conversation to see it here.
                        </p>
                    )}
                    <div className="flex max-h-[420px] flex-col gap-1 overflow-y-auto pr-1">
                        {conversations.map((conversation) => {
                            const isActive = conversationId === conversation.id;

                            return (
                                <button
                                    key={conversation.id}
                                    type="button"
                                    onClick={() => handleSelectConversation(conversation.id)}
                                    className={
                                        "flex w-full flex-col rounded-md border px-2 py-2 text-left transition-soft hover:bg-zinc-50 dark:hover:bg-zinc-900" +
                                        (isActive
                                            ? " border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                                            : " border-zinc-200 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300")
                                    }
                                >
                                    <span className="line-clamp-2 text-[11px] font-medium">
                                        {conversation.title}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>
            <Card className="flex-1 animate-soft-pop transition-soft border border-zinc-200/80 bg-card/80 shadow-md backdrop-blur-sm dark:border-zinc-800/80">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">AI Chat</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {chatTitle}
                    </p>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 pt-1 text-sm">
                    <div className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground">
                            Messages
                        </div>
                        <div className="flex max-h-[480px] flex-col gap-3 overflow-y-auto pr-2">
                            {messages.length === 0 && (
                                <p className="text-xs text-muted-foreground">
                                    Start the conversation by sending a message.
                                </p>
                            )}
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={
                                        message.role === "user"
                                            ? "ml-auto max-w-[80%] rounded-2xl border border-zinc-900/10 bg-zinc-900 px-3 py-2 text-xs text-zinc-50 shadow-sm dark:border-zinc-50/20 dark:bg-zinc-50 dark:text-zinc-900"
                                            : "mr-auto max-w-[80%] rounded-2xl border border-zinc-200 bg-zinc-100 px-3 py-2 text-xs text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                                    }
                                >
                                    <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                                        {message.role === "user" ? "You" : "Assistant"}
                                    </div>
                                    <div className="whitespace-pre-wrap text-xs">
                                        {message.content}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <form
                        onSubmit={handleSendMessage}
                        className="mt-2 flex flex-col gap-2 md:flex-row"
                    >
                        <Input
                            value={chatInput}
                            onChange={(event) => setChatInput(event.target.value)}
                            placeholder="Ask the assistant a question..."
                            className="flex-1 text-xs"
                        />
                        <Button
                            type="submit"
                            className="mt-1 h-9 px-4 text-xs md:mt-0"
                            loading={chatLoading}
                        >
                            Send
                        </Button>
                    </form>
                    {chatError && (
                        <p className="text-xs text-red-600 dark:text-red-400">
                            {chatError}
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
