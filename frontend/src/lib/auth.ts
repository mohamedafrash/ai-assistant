"use client";

import { apiRequest } from "./api";

export interface AuthUser {
    id: string;
    email: string;
    name?: string | null;
}

export interface AuthResponse {
    token: string;
    user: AuthUser;
}

const TOKEN_KEY = "ai-assistant-token";

export function storeToken(token: string): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(TOKEN_KEY, token);
    window.dispatchEvent(new Event("ai-auth-changed"));
}

export function getToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event("ai-auth-changed"));
}

export async function login(payload: {
    email: string;
    password: string;
}): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
    });

    storeToken(data.token);

    return data;
}

export async function signup(payload: {
    email: string;
    password: string;
    name?: string;
}): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(payload),
    });

    storeToken(data.token);

    return data;
}
