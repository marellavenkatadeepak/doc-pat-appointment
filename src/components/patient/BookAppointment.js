"use client";

import { useState } from "react";
import insforge from "@/lib/insforge";

export default function BookAppointment({ doctors, onBooked }) {
    const [selectedDoctor, setSelectedDoctor] = useState("");
    const [aptDate, setAptDate] = useState("");
    const [aptTime, setAptTime] = useState("");
    const [aptNotes, setAptNotes] = useState("");
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: "", text: "" });

    async function handleSubmit(e) {
        e.preventDefault();
        setMsg({ type: "", text: "" });
        setLoading(true);

        try {
            const { data: session } = await insforge.auth.getCurrentSession();
            const userId = session.session.user.id;

            const { error } = await insforge.database.from("appointments").insert([{
                patient_id: userId,
                doctor_id: selectedDoctor,
                appointment_date: aptDate,
                appointment_time: aptTime,
                notes: aptNotes,
                status: "pending",
            }]);

            if (error) {
                setMsg({ type: "error", text: "Failed to book appointment." });
            } else {
                setMsg({ type: "success", text: "Appointment booked successfully!" });
                setSelectedDoctor(""); setAptDate(""); setAptTime(""); setAptNotes("");
                onBooked();
            }
        } catch {
            setMsg({ type: "error", text: "An error occurred." });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-2xl">
            <div className="glass-card p-8">
                <h3 className="text-xl font-semibold text-white mb-6">Book an Appointment</h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                    {msg.text && (
                        <div className={`rounded-xl px-4 py-3 text-sm animate-slide-down ${msg.type === "error" ? "bg-red-500/10 border border-red-500/20 text-red-300" : "bg-accent-500/10 border border-accent-500/20 text-accent-300"}`}>
                            {msg.text}
                        </div>
                    )}

                    <div>
                        <label className="label-text">Select Doctor</label>
                        <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)} className="input-field" required>
                            <option value="" disabled>Choose a doctor</option>
                            {doctors.map((doc) => (
                                <option key={doc.id} value={doc.id} className="bg-dark-900">
                                    {doc.full_name} — {doc.specialization || "General"}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="label-text">Date</label>
                            <input type="date" value={aptDate} onChange={(e) => setAptDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className="input-field" required />
                        </div>
                        <div>
                            <label className="label-text">Time</label>
                            <input type="time" value={aptTime} onChange={(e) => setAptTime(e.target.value)} className="input-field" required />
                        </div>
                    </div>

                    <div>
                        <label className="label-text">Notes (Optional)</label>
                        <textarea value={aptNotes} onChange={(e) => setAptNotes(e.target.value)} placeholder="Describe your symptoms or reason for visit..." rows={3} className="input-field resize-none"></textarea>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                Booking...
                            </span>
                        ) : "Book Appointment"}
                    </button>
                </form>
            </div>
        </div>
    );
}
