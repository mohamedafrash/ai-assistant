import Link from "next/link";

import { AuthForm } from "../../../components/auth-form";

export default function SignupPage() {
    return (
        <div className="space-y-4">
            <AuthForm mode="signup" />
            <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
                Already have an account?{" "}
                <Link
                    href="/auth/login"
                    className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
                >
                    Sign in
                </Link>
            </p>
        </div>
    );
}
