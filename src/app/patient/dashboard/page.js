"use client";

import { useState, useEffect } from "react";
import insforge from "@/lib/insforge";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import PatientOverview from "@/components/patient/Overview";
import PatientAppointments from "@/components/patient/Appointments";
import PatientDocuments from "@/components/patient/Documents";
import BookAppointment from "@/components/patient/BookAppointment";
import UploadDocument from "@/components/patient/UploadDocument";

const tabs = [
    { id: "overview", label: "Overview", icon: "M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" },
    { id: "appointments", label: "Appointments", icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" },
    { id: "documents", label: "Documents", icon: "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" },
    { id: "book", label: "Book Appointment", icon: "M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
    { id: "upload", label: "Upload Document", icon: "M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" },
];

function DashboardContent() {
    const [activeTab, setActiveTab] = useState("overview");
    const [profile, setProfile] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    async function loadData() {
        try {
            const { data: session } = await insforge.auth.getCurrentSession();
            if (!session?.session) return;
            const userId = session.session.user.id;

            const [profileRes, doctorRes, aptRes, docRes] = await Promise.all([
                insforge.database.from("profiles").select("*").eq("id", userId).single(),
                insforge.database.from("profiles").select("*").eq("role", "doctor").order("full_name"),
                insforge.database.from("appointments").select("*, doctor:doctor_id(full_name, specialization)").eq("patient_id", userId).order("appointment_date", { ascending: false }),
                insforge.database.from("documents").select("*").eq("patient_id", userId).order("uploaded_at", { ascending: false }),
            ]);

            setProfile(profileRes.data);
            setDoctors(doctorRes.data || []);
            setAppointments(aptRes.data || []);
            setDocuments(docRes.data || []);
        } catch (err) {
            console.error("Failed to load:", err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Navbar role="patient" userName={profile?.full_name} />
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Welcome back, <span className="gradient-text">{profile?.full_name}</span>
                    </h1>
                    <p className="text-gray-400">Manage your health records and appointments</p>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                    {tabs.map((tab) => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? "bg-primary-500/20 text-primary-300 border border-primary-500/30" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                            </svg>
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="animate-fade-in">
                    {activeTab === "overview" && <PatientOverview appointments={appointments} documents={documents} setActiveTab={setActiveTab} />}
                    {activeTab === "appointments" && <PatientAppointments appointments={appointments} setActiveTab={setActiveTab} />}
                    {activeTab === "documents" && <PatientDocuments documents={documents} setActiveTab={setActiveTab} />}
                    {activeTab === "book" && <BookAppointment doctors={doctors} onBooked={loadData} />}
                    {activeTab === "upload" && <UploadDocument onUploaded={loadData} />}
                </div>
            </div>
        </div>
    );
}

export default function PatientDashboard() {
    return (
        <AuthGuard requiredRole="patient">
            <DashboardContent />
        </AuthGuard>
    );
}
