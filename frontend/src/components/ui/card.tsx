"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                "rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950",
                className,
            )}
            {...props}
        />
    ),
);

Card.displayName = "Card";

export const CardHeader = (props: React.HTMLAttributes<HTMLDivElement>) => {
    const { className, ...rest } = props;
    return (
        <div
            className={cn("mb-4 flex flex-col gap-2 text-center", className)}
            {...rest}
        />
    );
};

export const CardTitle = (props: React.HTMLAttributes<HTMLHeadingElement>) => {
    const { className, ...rest } = props;
    return (
        <h2
            className={cn("text-lg font-semibold tracking-tight", className)}
            {...rest}
        />
    );
};

export const CardDescription = (props: React.HTMLAttributes<HTMLParagraphElement>) => {
    const { className, ...rest } = props;
    return (
        <p
            className={cn("text-sm text-zinc-500 dark:text-zinc-400", className)}
            {...rest}
        />
    );
};

export const CardContent = (props: React.HTMLAttributes<HTMLDivElement>) => {
    const { className, ...rest } = props;
    return <div className={cn("space-y-4", className)} {...rest} />;
};
