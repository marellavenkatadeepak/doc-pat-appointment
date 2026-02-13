"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import insforge from "@/lib/insforge";
import { useState } from "react";

export default function Navbar({ role, userName }) {
    const router = useRouter();
    const [loggingOut, setLoggingOut] = useState(false);

    async function handleLogout() {
        setLoggingOut(true);
        await insforge.auth.signOut();
        router.push("/");
    }

    const isDoctor = role === "doctor";
    const accentClass = isDoctor ? "from-accent-500 to-accent-600" : "from-primary-500 to-primary-600";

    return (
        <nav className="border-b border-white/5 bg-dark-950/80 backdrop-blur-xl sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${accentClass} flex items-center justify-center`}>
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
                            </svg>
                        </div>
                        <span className="text-lg font-bold gradient-text">MediConnect</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-1 ml-4">
                        <Link
                            href={`/${role}/dashboard`}
                            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-all"
                        >
                            Dashboard
                        </Link>
                        {isDoctor && (
                            <Link
                                href="/doctor/dashboard#patients"
                                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-all"
                            >
                                Patients
                            </Link>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                        <div className={`w-2 h-2 rounded-full ${isDoctor ? 'bg-accent-400' : 'bg-primary-400'}`}></div>
                        <span className="text-sm text-gray-300">{userName || role}</span>
                        <span className="text-xs text-gray-500 capitalize">({role})</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="text-sm text-gray-400 hover:text-red-400 transition-colors font-medium disabled:opacity-50"
                    >
                        {loggingOut ? "..." : "Logout"}
                    </button>
                </div>
            </div>
        </nav>
    );
}
