const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export function getApiBaseUrl(): string {
    return API_BASE_URL;
}

const TOKEN_KEY = "ai-assistant-token";

function getStoredToken(): string | null {
    if (typeof window === "undefined") return null;

    try {
        return window.localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

export interface ApiError {
    status: number;
    message: string;
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const url = `${API_BASE_URL}${path}`;

    const token = getStoredToken();

    const res = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers ?? {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    let data: unknown;
    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        const message =
            (data && typeof data === "object" && "message" in data
                ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (data as any).message
                : null) ?? "Something went wrong";

        const error: ApiError = {
            status: res.status,
            message,
        };

        throw error;
    }

    return data as T;
}
