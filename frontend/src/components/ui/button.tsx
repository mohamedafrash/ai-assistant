"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant =
    | "default"
    | "outline"
    | "ghost"
    | "secondary"
    | "destructive";

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    loading?: boolean;
}

const baseStyles =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";

const variants: Record<ButtonVariant, string> = {
    default:
        "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200",
    outline:
        "border border-zinc-200 bg-transparent hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900",
    ghost:
        "bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-900",
    secondary:
        "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700",
    destructive:
        "bg-red-600 text-zinc-50 hover:bg-red-700",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", loading, children, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(baseStyles, variants[variant], className)}
                disabled={loading || props.disabled}
                {...props}
            >
                {loading && (
                    <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                )}
                <span>{children}</span>
            </button>
        );
    },
);

Button.displayName = "Button";
