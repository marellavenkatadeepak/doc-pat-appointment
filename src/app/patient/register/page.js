"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import insforge from "@/lib/insforge";

export default function PatientRegister() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    async function handleRegister(e) {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setLoading(true);

        try {
            // Register with InsForge Auth
            const { data, error: authError } = await insforge.auth.signUp({
                email: formData.email,
                password: formData.password,
                name: formData.fullName,
            });

            if (authError) {
                setError(authError.message || "Registration failed.");
                setLoading(false);
                return;
            }

            if (data?.requireEmailVerification) {
                // Redirect to verification page with user details
                const params = new URLSearchParams({
                    email: formData.email,
                    role: "patient",
                    name: formData.fullName,
                    phone: formData.phone || "",
                });
                router.push(`/verify-email?${params.toString()}`);
                return;
            }

            // If no email verification required, create profile directly
            const { error: profileError } = await insforge.database.from("profiles").insert([
                {
                    id: data.user.id,
                    role: "patient",
                    full_name: formData.fullName,
                    email: formData.email,
                    phone: formData.phone,
                },
            ]);

            if (profileError) {
                setError("Account created but profile setup failed. Please contact support.");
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
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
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
                    <h1 className="text-3xl font-bold text-white mb-2">Patient Registration</h1>
                    <p className="text-gray-400">Create your account to get started</p>
                </div>

                {/* Form */}
                <div className="glass-card p-8 animated-border">
                    <form onSubmit={handleRegister} className="space-y-5">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-300 text-sm animate-slide-down">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="label-text">Full Name</label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label className="label-text">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="patient@example.com"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label className="label-text">Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+1 (555) 123-4567"
                                className="input-field"
                            />
                        </div>

                        <div>
                            <label className="label-text">Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="input-field"
                                required
                            />
                        </div>

                        <div>
                            <label className="label-text">Confirm Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="input-field"
                                required
                            />
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full">
                            {loading ? (
                                <span className="inline-flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Creating account...
                                </span>
                            ) : (
                                "Create Account"
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-400">
                            Already have an account?{" "}
                            <Link href="/patient/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                                Sign in
                            </Link>
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            Are you a doctor?{" "}
                            <Link href="/doctor/register" className="text-accent-400 hover:text-accent-300 font-medium transition-colors">
                                Register as doctor
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
