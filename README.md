# MediConnect

[Open the demo](https://doc-pat-appointment.vercel.app) · [Database schema](schema.sql) · [Patient booking](src/components/patient/BookAppointment.js) · [Doctor dashboard](src/app/doctor/dashboard/page.js)

Patients request appointments and upload documents. Doctors review bookings from a separate dashboard. The app uses InsForge for identity, relational data and file storage.

```mermaid
flowchart LR
    Patient --> App[Next.js]
    Doctor --> App
    App --> Auth[InsForge Auth]
    App --> DB[(PostgreSQL)]
    App --> Files[Document storage]
```

## Local setup

1. Install Node.js 22 and npm. Create a development InsForge project with email authentication.
2. Apply [schema.sql](schema.sql) to the empty project. Create a private `medical-documents` bucket. Configure access policies for the tables and bucket before sharing the instance.
3. In the project root, create `.env.local` with `NEXT_PUBLIC_INSFORGE_URL` and `NEXT_PUBLIC_INSFORGE_ANON_KEY`. Both values are browser-visible. Use only the public client key.
4. Run `npm ci`, then `npm run dev`. Open `http://localhost:3000`.

## Verification and limits

Run `npm run lint` and `npm run build`. Register fictional doctor and patient accounts, complete email verification, request a slot and check the status in both dashboards. With a second patient, confirm that unrelated files are inaccessible.

Use synthetic records only. A client-side route guard cannot enforce database or storage permissions. This prototype requires a separate authorization review before handling real records.

Individual project by Marella Venkata Deepak.
