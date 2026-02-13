"use client";

import { useState, useEffect } from "react";
import insforge from "@/lib/insforge";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";

const tabs = [
    { id: "overview", label: "Overview", icon: "M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" },
    { id: "appointments", label: "Appointments", icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" },
    { id: "patients", label: "Patients", icon: "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" },
];

function getStatusClass(status) {
    const c = { pending: "status-pending", confirmed: "status-confirmed", completed: "status-completed", cancelled: "status-cancelled" };
    return c[status] || "status-pending";
}

function DashboardContent() {
    const [activeTab, setActiveTab] = useState("overview");
    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientDocs, setPatientDocs] = useState([]);
    const [docsLoading, setDocsLoading] = useState(false);

    useEffect(() => { loadData(); }, []);

    async function loadData() {
        try {
            const { data: session } = await insforge.auth.getCurrentSession();
            if (!session?.session) return;
            const userId = session.session.user.id;

            const [profileRes, aptRes] = await Promise.all([
                insforge.database.from("profiles").select("*").eq("id", userId).single(),
                insforge.database.from("appointments").select("*, patient:patient_id(id, full_name, email, phone)").eq("doctor_id", userId).order("appointment_date", { ascending: false }),
            ]);

            setProfile(profileRes.data);
            setAppointments(aptRes.data || []);

            // Extract unique patients
            const uniquePatients = {};
            (aptRes.data || []).forEach((a) => {
                if (a.patient && !uniquePatients[a.patient.id]) {
                    uniquePatients[a.patient.id] = a.patient;
                }
            });
            setPatients(Object.values(uniquePatients));
        } catch (err) {
            console.error("Failed to load:", err);
        } finally {
            setLoading(false);
        }
    }

    async function updateStatus(aptId, newStatus) {
        setUpdating(aptId);
        try {
            await insforge.database.from("appointments").update({ status: newStatus }).eq("id", aptId);
            loadData();
        } catch (err) {
            console.error("Update failed:", err);
        } finally {
            setUpdating(null);
        }
    }

    async function viewPatientDocs(patient) {
        setSelectedPatient(patient);
        setDocsLoading(true);
        try {
            const { data } = await insforge.database.from("documents").select("*").eq("patient_id", patient.id).order("uploaded_at", { ascending: false });
            setPatientDocs(data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setDocsLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-accent-500/30 border-t-accent-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    const pendingCount = appointments.filter((a) => a.status === "pending").length;
    const confirmedCount = appointments.filter((a) => a.status === "confirmed").length;

    return (
        <div className="min-h-screen">
            <Navbar role="doctor" userName={profile?.full_name} />
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Dr. <span className="gradient-text">{profile?.full_name}</span>
                    </h1>
                    <p className="text-gray-400">{profile?.specialization || "General Practitioner"} • Practice Dashboard</p>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                    {tabs.map((tab) => (
                        <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSelectedPatient(null); }}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? "bg-accent-500/20 text-accent-300 border border-accent-500/30" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                            </svg>
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="animate-fade-in">
                    {/* Overview */}
                    {activeTab === "overview" && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {[
                                    { label: "Total Appointments", value: appointments.length, color: "accent" },
                                    { label: "Pending Review", value: pendingCount, color: "yellow" },
                                    { label: "Total Patients", value: patients.length, color: "primary" },
                                ].map((s, i) => (
                                    <div key={i} className="glass-card p-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl bg-${s.color}-500/20 border border-${s.color}-500/30 flex items-center justify-center`}>
                                                <span className={`text-xl font-bold text-${s.color}-400`}>{s.value}</span>
                                            </div>
                                            <p className="text-sm text-gray-400">{s.label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="glass-card p-6">
                                <h3 className="text-lg font-semibold text-white mb-4">Recent Appointments</h3>
                                {appointments.length === 0 ? (
                                    <p className="text-gray-500 text-sm">No appointments yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {appointments.slice(0, 5).map((apt) => (
                                            <div key={apt.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                                <div>
                                                    <p className="font-medium text-white">{apt.patient?.full_name || "Patient"}</p>
                                                    <p className="text-sm text-gray-400">{new Date(apt.appointment_date).toLocaleDateString()} at {apt.appointment_time}</p>
                                                </div>
                                                <span className={getStatusClass(apt.status)}>{apt.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Appointments */}
                    {activeTab === "appointments" && (
                        <div className="table-container">
                            {appointments.length === 0 ? (
                                <div className="p-12 text-center">
                                    <p className="text-gray-400 font-medium">No appointments yet</p>
                                </div>
                            ) : (
                                <table className="data-table">
                                    <thead>
                                        <tr><th>Patient</th><th>Date</th><th>Time</th><th>Notes</th><th>Status</th><th>Actions</th></tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map((apt) => (
                                            <tr key={apt.id}>
                                                <td className="font-medium text-white">{apt.patient?.full_name || "—"}</td>
                                                <td>{new Date(apt.appointment_date).toLocaleDateString()}</td>
                                                <td>{apt.appointment_time}</td>
                                                <td className="max-w-xs truncate">{apt.notes || "—"}</td>
                                                <td><span className={getStatusClass(apt.status)}>{apt.status}</span></td>
                                                <td>
                                                    <div className="flex gap-2">
                                                        {apt.status === "pending" && (
                                                            <>
                                                                <button onClick={() => updateStatus(apt.id, "confirmed")} disabled={updating === apt.id}
                                                                    className="text-xs px-3 py-1.5 rounded-lg bg-accent-500/20 text-accent-300 hover:bg-accent-500/30 transition-colors disabled:opacity-50">
                                                                    Confirm
                                                                </button>
                                                                <button onClick={() => updateStatus(apt.id, "cancelled")} disabled={updating === apt.id}
                                                                    className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors disabled:opacity-50">
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        )}
                                                        {apt.status === "confirmed" && (
                                                            <button onClick={() => updateStatus(apt.id, "completed")} disabled={updating === apt.id}
                                                                className="text-xs px-3 py-1.5 rounded-lg bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 transition-colors disabled:opacity-50">
                                                                Complete
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}

                    {/* Patients */}
                    {activeTab === "patients" && !selectedPatient && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {patients.length === 0 ? (
                                <div className="col-span-full glass-card p-12 text-center">
                                    <p className="text-gray-400 font-medium">No patients yet</p>
                                </div>
                            ) : (
                                patients.map((p) => (
                                    <div key={p.id} className="glass-card-hover p-6 cursor-pointer" onClick={() => viewPatientDocs(p)}>
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center">
                                                <span className="text-lg font-bold text-primary-400">{p.full_name?.[0] || "?"}</span>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-white">{p.full_name}</p>
                                                <p className="text-sm text-gray-400">{p.email}</p>
                                                {p.phone && <p className="text-xs text-gray-500">{p.phone}</p>}
                                            </div>
                                        </div>
                                        <p className="text-xs text-primary-400 mt-4">Click to view documents →</p>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Patient Documents View */}
                    {activeTab === "patients" && selectedPatient && (
                        <div className="space-y-4">
                            <button onClick={() => setSelectedPatient(null)} className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                                </svg>
                                Back to patients
                            </button>

                            <div className="glass-card p-6">
                                <h3 className="text-lg font-semibold text-white mb-1">{selectedPatient.full_name}&apos;s Documents</h3>
                                <p className="text-sm text-gray-400 mb-6">{selectedPatient.email}</p>

                                {docsLoading ? (
                                    <div className="flex justify-center py-8">
                                        <div className="w-8 h-8 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div>
                                    </div>
                                ) : patientDocs.length === 0 ? (
                                    <p className="text-gray-500 text-sm py-8 text-center">No documents uploaded by this patient.</p>
                                ) : (
                                    <table className="data-table">
                                        <thead><tr><th>File Name</th><th>Type</th><th>Uploaded</th><th>Action</th></tr></thead>
                                        <tbody>
                                            {patientDocs.map((doc) => (
                                                <tr key={doc.id}>
                                                    <td className="font-medium text-white">{doc.file_name}</td>
                                                    <td>{doc.file_type || "—"}</td>
                                                    <td>{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                                                    <td>
                                                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
                                                            View / Download
                                                        </a>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function DoctorDashboard() {
    return (
        <AuthGuard requiredRole="doctor">
            <DashboardContent />
        </AuthGuard>
    );
}
