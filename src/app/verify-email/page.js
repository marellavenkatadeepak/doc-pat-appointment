"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import insforge from "@/lib/insforge";

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "";
    const role = searchParams.get("role") || "patient";
    const fullName = searchParams.get("name") || "";
    const phone = searchParams.get("phone") || "";
    const specialization = searchParams.get("specialization") || "";

    const [code, setCode] = useState(["", "", "", "", "", ""]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [resendMsg, setResendMsg] = useState("");
    const inputRefs = useRef([]);

    useEffect(() => {
        if (inputRefs.current[0]) inputRefs.current[0].focus();
    }, []);

    function handleChange(index, value) {
        if (!/^\d*$/.test(value)) return;
        const newCode = [...code];
        newCode[index] = value.slice(-1);
        setCode(newCode);
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    }

    function handleKeyDown(index, e) {
        if (e.key === "Backspace" && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    }

    function handlePaste(e) {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        const newCode = [...code];
        for (let i = 0; i < 6; i++) {
            newCode[i] = pasted[i] || "";
        }
        setCode(newCode);
        const focusIndex = Math.min(pasted.length, 5);
        inputRefs.current[focusIndex]?.focus();
    }

    async function handleVerify(e) {
        e.preventDefault();
        const otp = code.join("");
        if (otp.length !== 6) {
            setError("Please enter the full 6-digit code.");
            return;
        }

        setError("");
        setLoading(true);

        try {
            const { data, error: verifyError } = await insforge.auth.verifyEmail({
                email,
                otp,
            });

            if (verifyError) {
                setError(verifyError.message || "Verification failed. Please try again.");
                setLoading(false);
                return;
            }

            // Now create the profile after successful verification
            const userId = data.user.id;
            const profileData = {
                id: userId,
                role,
                full_name: fullName,
                email,
                phone: phone || null,
            };
            if (role === "doctor" && specialization) {
                profileData.specialization = specialization;
            }

            const { error: profileError } = await insforge.database.from("profiles").insert([profileData]);

            if (profileError) {
                console.error("Profile creation error:", profileError);
                // Still redirect — account is verified, profile can be created later
            }

            router.push(`/${role}/dashboard`);
        } catch (err) {
            console.error("Verification error:", err);
            setError("An unexpected error occurred.");
            setLoading(false);
        }
    }

    async function handleResend() {
        setResending(true);
        setResendMsg("");
        try {
            const { data, error: resendError } = await insforge.auth.resendVerificationEmail({ email });
            if (resendError) {
                setResendMsg("Failed to resend. Please try again.");
            } else {
                setResendMsg("Verification code resent! Check your email.");
            }
        } catch {
            setResendMsg("Failed to resend.");
        } finally {
            setResending(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-6">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Verify Your Email</h1>
                    <p className="text-gray-400">
                        We sent a 6-digit code to<br />
                        <span className="text-primary-400 font-medium">{email}</span>
                    </p>
                </div>

                <div className="glass-card p-8">
                    <form onSubmit={handleVerify} className="space-y-6">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-300 text-sm animate-slide-down">
                                {error}
                            </div>
                        )}

                        {resendMsg && (
                            <div className="bg-accent-500/10 border border-accent-500/20 rounded-xl px-4 py-3 text-accent-300 text-sm animate-slide-down">
                                {resendMsg}
                            </div>
                        )}

                        <div className="flex justify-center gap-3" onPaste={handlePaste}>
                            {code.map((digit, i) => (
                                <input
                                    key={i}
                                    ref={(el) => (inputRefs.current[i] = el)}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleChange(i, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(i, e)}
                                    className="w-12 h-14 text-center text-xl font-bold rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/50 transition-all"
                                />
                            ))}
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full">
                            {loading ? (
                                <span className="inline-flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Verifying...
                                </span>
                            ) : "Verify Email"}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-400">
                            Didn&apos;t receive the code?{" "}
                            <button onClick={handleResend} disabled={resending} className="text-primary-400 hover:text-primary-300 font-medium transition-colors disabled:opacity-50">
                                {resending ? "Sending..." : "Resend code"}
                            </button>
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                            <Link href={`/${role}/register`} className="text-gray-400 hover:text-white transition-colors">
                                ← Back to registration
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function VerifyEmail() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        }>
            <VerifyEmailContent />
        </Suspense>
    );
}
