"use client";

export default function PatientAppointments({ appointments, setActiveTab }) {
    function getStatusClass(status) {
        const c = { pending: "status-pending", confirmed: "status-confirmed", completed: "status-completed", cancelled: "status-cancelled" };
        return c[status] || "status-pending";
    }

    if (appointments.length === 0) {
        return (
            <div className="glass-card p-12 text-center">
                <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                </svg>
                <p className="text-gray-400 font-medium">No appointments yet</p>
                <button onClick={() => setActiveTab("book")} className="btn-primary mt-4 text-sm">Book Your First Appointment</button>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="data-table">
                <thead>
                    <tr>
                        <th>Doctor</th>
                        <th>Specialization</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
                    {appointments.map((apt) => (
                        <tr key={apt.id}>
                            <td className="font-medium text-white">{apt.doctor?.full_name || "—"}</td>
                            <td>{apt.doctor?.specialization || "—"}</td>
                            <td>{new Date(apt.appointment_date).toLocaleDateString()}</td>
                            <td>{apt.appointment_time}</td>
                            <td><span className={getStatusClass(apt.status)}>{apt.status}</span></td>
                            <td className="max-w-xs truncate">{apt.notes || "—"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
