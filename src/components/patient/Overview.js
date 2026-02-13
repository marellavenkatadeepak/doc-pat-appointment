"use client";

export default function PatientOverview({ appointments, documents, setActiveTab }) {
    function getStatusClass(status) {
        const c = { pending: "status-pending", confirmed: "status-confirmed", completed: "status-completed", cancelled: "status-cancelled" };
        return c[status] || "status-pending";
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Total Appointments", value: appointments.length, color: "primary", icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" },
                    { label: "Uploaded Documents", value: documents.length, color: "accent", icon: "M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" },
                    { label: "Pending", value: appointments.filter((a) => a.status === "pending").length, color: "yellow", icon: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-6">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl bg-${stat.color}-500/20 border border-${stat.color}-500/30`}>
                                <svg className={`w-6 h-6 text-${stat.color}-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d={stat.icon} />
                                </svg>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-white">{stat.value}</p>
                                <p className="text-sm text-gray-400">{stat.label}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Appointments</h3>
                {appointments.length === 0 ? (
                    <p className="text-gray-500 text-sm">No appointments yet. Book your first appointment!</p>
                ) : (
                    <div className="space-y-3">
                        {appointments.slice(0, 5).map((apt) => (
                            <div key={apt.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                                <div>
                                    <p className="font-medium text-white">{apt.doctor?.full_name || "Doctor"}</p>
                                    <p className="text-sm text-gray-400">{apt.doctor?.specialization} • {new Date(apt.appointment_date).toLocaleDateString()} at {apt.appointment_time}</p>
                                </div>
                                <span className={getStatusClass(apt.status)}>{apt.status}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
