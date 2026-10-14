# MediLink — Centralized Nationwide Paperless Hospital Ecosystem

MediLink is an all-in-one, paperless, centralized healthcare cloud platform designed to unify hospitals, clinics, and diagnostic chains across India. Aligned with India's **Ayushman Bharat Digital Mission (ABDM)**, every citizen is issued a **14-Digit Unique Health Identifier (UHID / ABHA)** and a digital QR Health Card that grants seamless, paperless continuity of care anywhere in India.

---

## 🌐 Independent Web Pages & Portals

Each healthcare role now operates on its own **dedicated independent webpage with its own login system**:

| Portal | URL Path | Login Method | Key Features |
|---|---|---|---|
| **Login Gateway** | `/login` | Role Selector / Email / UHID | Unified gateway with 1-Click Fast Access buttons for testing each role. |
| **1. Reception Desk** | `/reception` | Front Desk Credentials | 14-digit UHID issuance, ABDM QR Health Card generation, OPD queue token issuance. |
| **2. Doctor Portal** | `/doctor` | Physician Credentials | **Digital Tablet Stylus Prescription Pad** (freehand stylus writing with Pen, Highlighter, Eraser & Quick Stamps — no tedious boxes!) + **Check Previous Reports & Records** inspector. |
| **3. Patient Health Locker** | `/patient` | 14-Digit UHID / Mobile OTP | View & print national ABHA Health Card, chronological timeline of prescriptions and lab reports, live OPD queue token tracker. |
| **4. Medical Store (Pharmacy)** | `/pharmacy` | Pharmacist Credentials | UHID prescription lookup, digital drug dispensing verification, stock deduction, live inventory & batch expiry alerts. |
| **5. Diagnostic Laboratory** | `/laboratory` | Pathologist Credentials | Search test requisitions by Patient UHID, sample collection tracking, automated parameter entry with High/Low flags, instant cloud sync. |
| **6. Hospital Administration** | `/hospital-admin` | Admin Credentials | Hospital performance KPIs (OPD footfall, doctor load, lab turnaround, bed capacity), staff directory & doctor chamber allocations. |
| **7. Company Super Admin** | `/super-admin` | MediLink HQ Credentials | Pan-India master patient registry search, nationwide hospital onboarding, disease surveillance trends (Dengue, Diabetes), ABDM audit logs. |

---

## ✍️ Doctor Digital Tablet Stylus Prescription Pad

Doctors are no longer forced to fill rigid input boxes. When consulting a patient:
1. **Digital Canvas**: Freehand stylus writing with Ballpoint Pen, Highlighter, Eraser, and natural pen strokes.
2. **Quick Medical Stamps**: One-click stamps for common Indian medications (e.g., `+ Tab Dolo 650mg 1-0-1`, `+ Cap Augmentin 625mg BD`, `+ Steam inhalation BD`, `+ Complete bed rest 3 days`).
3. **📂 Check Previous Reports & Records**: One-click inspector to review previous diagnostic lab reports, past doctor consultations, and previous prescriptions before issuing new advice.
4. **Digitally Inked E-Prescription**: Finalized prescriptions save the doctor's authentic handwriting as an official digital prescription.

---

## 🔄 End-to-End Paperless Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    actor Reception
    actor Doctor
    actor Lab
    actor Pharmacy

    Patient->>Reception: Arrives at hospital counter
    Reception->>Reception: Registers citizen & generates 14-Digit UHID (91-XXXX-XXXX-XXXX)
    Reception->>Doctor: Allots Doctor & issues OPD Token (e.g. OPD-GEN-101)
    Doctor->>Doctor: Calls patient, reviews vitals & allergy warnings
    Doctor->>Lab: Writes e-Prescription & orders Lab Tests linked to UHID
    Lab->>Lab: Enters Patient UHID -> views pending tests
    Lab->>Lab: Conducts test, inputs parameters & publishes digital report
    Doctor->>Doctor: Reviews lab report online & provides follow-up advice (No paper needed!)
    Patient->>Pharmacy: Visits pharmacy counter
    Pharmacy->>Pharmacy: Enters Patient UHID -> dispenses prescribed drugs & updates inventory
    Patient->>Patient: Accesses all records, prescriptions & lab reports in Patient Locker
```

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Lucide Icons, Modern Vanilla CSS Design System with responsive mobile/desktop layouts and print stylesheets.
- **Backend**: Node.js, Express REST API, Multer (file & lab document upload), CORS.
- **Database**: 
  - **Embedded SQLite (out-of-the-box)**: Starts instantly with zero setup or external server dependencies. Pre-seeded with authentic Indian hospitals (AIIMS, Apollo, Fortis, Lilavati, Manipal), doctors, patient records, medications, and lab tests.
  - **PostgreSQL / MySQL Ready**: To connect a production PostgreSQL database, configure `DATABASE_URL` in `.env`.

---

## 🚀 Getting Started

### 1. Run the Backend API Server
```bash
# In the root folder
npm run server
```
*The server will start on `http://localhost:5001` with SQLite database initialized and pre-seeded.*

### 2. Run the Frontend (Vite)
```bash
# In another terminal
npm run client
```
*The web app will open at `http://localhost:3000` with live API proxying to port 5001.*

### 3. Or Run Both Concurrently
```bash
npm run dev
```

---

## 📋 Pre-Seeded Test Data

| Role | Name / UHID | Details |
|---|---|---|
| **Patient 1** | `91-4521-8890-1234` | Rahul Sharma (Type 2 Diabetes, Penicillin Allergy, Pending Lab Order) |
| **Patient 2** | `91-7890-3412-5678` | Priya Nair (Asthma, Active Prescription for Inhalers) |
| **Patient 3** | `91-2309-8812-9901` | Kavita Patel (Hypertension, Routine review) |
| **Doctor 1** | Dr. Rajesh Sharma | General Medicine (OPD-102) |
| **Doctor 2** | Dr. Ananya Iyer | Cardiology (OPD-105) |
| **Hospital** | AIIMS New Delhi | Apex Institution (`IN-DL-AIIMS-001`) |
