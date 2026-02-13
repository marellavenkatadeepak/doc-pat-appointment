"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import insforge from "@/lib/insforge";

export default function DoctorLogin() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const { data, error: authError } = await insforge.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) {
                setError(authError.message || "Login failed");
                setLoading(false);
                return;
            }

            // Verify role
            const { data: profile, error: profileError } = await insforge.database
                .from("profiles")
                .select("role")
                .eq("id", data.user.id)
                .single();

            if (profileError || profile?.role !== "doctor") {
                setError("This account is not registered as a doctor.");
                await insforge.auth.signOut();
                setLoading(false);
                return;
            }

            router.push("/doctor/dashboard");
        } catch (err) {
            setError("An unexpected error occurred.");
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-md animate-fade-in">
                {/* Header */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-accent-600 flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                            </svg>
                        </div>
                    </Link>
                    <h1 className="text-3xl font-bold text-white mb-2">Doctor Login</h1>
                    <p className="text-gray-400">Access your practice dashboard</p>
                </div>

                {/* Form */}
                <div className="glass-card p-8 animated-border">
                    <form onSubmit={handleLogin} className="space-y-5">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-300 text-sm animate-slide-down">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="label-text">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="doctor@example.com"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label className="label-text">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="input-field"
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading} className="btn-accent w-full">
                            {loading ? (
                                <span className="inline-flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Signing in...
                                </span>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-400">
                            Don&apos;t have an account?{" "}
                            <Link href="/doctor/register" className="text-accent-400 hover:text-accent-300 font-medium transition-colors">
                                Register here
                            </Link>
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            Are you a patient?{" "}
                            <Link href="/patient/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                                Patient login
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
