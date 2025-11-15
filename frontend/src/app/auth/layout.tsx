import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Authentication | AI Assistant",
    description: "Sign in or create an account to use the AI assistant.",
};

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex w-full min-h-[calc(100vh-4rem)] items-center justify-center bg-auth-grid bg-zinc-50/90 px-4 py-8 dark:bg-black">
            <div className="w-full max-w-md animate-soft-pop transition-soft">
                {children}
            </div>
        </div>
    );
}
