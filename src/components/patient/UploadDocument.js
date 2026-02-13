"use client";

import { useState } from "react";
import insforge from "@/lib/insforge";

export default function UploadDocument({ onUploaded }) {
    const [uploadFile, setUploadFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [msg, setMsg] = useState({ type: "", text: "" });

    async function handleSubmit(e) {
        e.preventDefault();
        if (!uploadFile) return;
        setMsg({ type: "", text: "" });
        setUploading(true);

        try {
            const { data: session } = await insforge.auth.getCurrentSession();
            const userId = session.session.user.id;
            const fileExt = uploadFile.name.split(".").pop();
            const fileName = `${userId}/${Date.now()}.${fileExt}`;

            const { data: uploadData, error: uploadError } = await insforge.storage.from("medical-documents").upload(fileName, uploadFile);
            if (uploadError) {
                console.error("Upload error:", uploadError);
                setMsg({ type: "error", text: "File upload failed." });
                setUploading(false);
                return;
            }

            const { error: dbError } = await insforge.database.from("documents").insert([{
                patient_id: userId,
                file_name: uploadFile.name,
                file_url: uploadData.url,
                file_type: uploadFile.type,
            }]);

            if (dbError) {
                setMsg({ type: "error", text: "File uploaded but metadata save failed." });
            } else {
                setMsg({ type: "success", text: "Document uploaded successfully!" });
                setUploadFile(null);
                const inp = document.getElementById("file-upload");
                if (inp) inp.value = "";
                onUploaded();
            }
        } catch {
            setMsg({ type: "error", text: "An error occurred during upload." });
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="max-w-2xl">
            <div className="glass-card p-8">
                <h3 className="text-xl font-semibold text-white mb-6">Upload Medical Document</h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                    {msg.text && (
                        <div className={`rounded-xl px-4 py-3 text-sm animate-slide-down ${msg.type === "error" ? "bg-red-500/10 border border-red-500/20 text-red-300" : "bg-accent-500/10 border border-accent-500/20 text-accent-300"}`}>
                            {msg.text}
                        </div>
                    )}

                    <div>
                        <label className="label-text">Select File</label>
                        <input id="file-upload" type="file" onChange={(e) => setUploadFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" required />
                        <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-40 rounded-xl border-2 border-dashed border-white/10 hover:border-primary-500/50 bg-white/5 hover:bg-white/10 cursor-pointer transition-all">
                            {uploadFile ? (
                                <div className="text-center">
                                    <svg className="w-10 h-10 text-primary-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                    </svg>
                                    <p className="text-sm text-white font-medium">{uploadFile.name}</p>
                                    <p className="text-xs text-gray-500 mt-1">{(uploadFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <svg className="w-10 h-10 text-gray-500 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                                    </svg>
                                    <p className="text-sm text-gray-400">Click to upload or drag and drop</p>
                                    <p className="text-xs text-gray-500 mt-1">PDF, JPG, PNG, DOC up to 10MB</p>
                                </div>
                            )}
                        </label>
                    </div>

                    <button type="submit" disabled={uploading || !uploadFile} className="btn-primary w-full">
                        {uploading ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                Uploading...
                            </span>
                        ) : "Upload Document"}
                    </button>
                </form>
            </div>
        </div>
    );
}
