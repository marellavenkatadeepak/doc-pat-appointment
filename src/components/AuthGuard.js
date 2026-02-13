"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import insforge from "@/lib/insforge";

export default function AuthGuard({ children, requiredRole }) {
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        try {
            const { data: sessionData, error: sessionError } = await insforge.auth.getCurrentSession();

            if (sessionError || !sessionData?.session) {
                router.push(`/${requiredRole}/login`);
                return;
            }

            const userId = sessionData.session.user.id;

            const { data: profile, error: profileError } = await insforge.database
                .from("profiles")
                .select("role")
                .eq("id", userId)
                .single();

            if (profileError || !profile || profile.role !== requiredRole) {
                router.push(`/${requiredRole}/login`);
                return;
            }

            setAuthorized(true);
        } catch (err) {
            console.error("Auth check failed:", err);
            router.push(`/${requiredRole}/login`);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div>
                    <p className="text-gray-400 text-sm">Verifying access...</p>
                </div>
            </div>
        );
    }

    if (!authorized) return null;

    return <>{children}</>;
}
