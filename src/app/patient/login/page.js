"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import insforge from "@/lib/insforge";

export default function PatientLogin() {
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

            if (profileError || profile?.role !== "patient") {
                setError("This account is not registered as a patient.");
                await insforge.auth.signOut();
                setLoading(false);
                return;
            }

            router.push("/patient/dashboard");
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
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                            </svg>
                        </div>
                    </Link>
                    <h1 className="text-3xl font-bold text-white mb-2">Patient Login</h1>
                    <p className="text-gray-400">Access your medical records and appointments</p>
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
                                placeholder="patient@example.com"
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

                        <button type="submit" disabled={loading} className="btn-primary w-full">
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
                            <Link href="/patient/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                                Register here
                            </Link>
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            Are you a doctor?{" "}
                            <Link href="/doctor/login" className="text-accent-400 hover:text-accent-300 font-medium transition-colors">
                                Doctor login
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
