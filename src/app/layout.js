import "./globals.css";

export const metadata = {
  title: "MediConnect - Medical Document & Appointment Platform",
  description:
    "Upload medical documents, book appointments with doctors, and manage your healthcare journey all in one place.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="mesh-gradient min-h-screen" style={{ backgroundColor: '#0f1629', color: '#f3f4f6' }}>{children}</body>
    </html>
  );
}
