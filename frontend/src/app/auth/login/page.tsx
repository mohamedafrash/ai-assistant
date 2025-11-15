import Link from "next/link";

import { AuthForm } from "../../../components/auth-form";

export default function LoginPage() {
    return (
        <div className="space-y-4">
            <AuthForm mode="login" />
            <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
                Don&apos;t have an account?{" "}
                <Link
                    href="/auth/signup"
                    className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
                >
                    Sign up
                </Link>
            </p>
        </div>
    );
}
