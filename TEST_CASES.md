# Software Engineering
## Test Case Specification Document (Doc: T_01)
### Project: MediLink — Centralized Nationwide Paperless Hospital Ecosystem

---

**Document ID:** MEDILINK_TC_01  
**Standard:** Software Engineering Test Case Template (Doc: T_01)  
**System:** MediLink Healthcare Platform  
**Target Release:** v1.0.0 (Production / ABDM Aligned)  
**Designed by:** Quality Assurance & Software Engineering Team  
**Design Date:** 30/10/2026  
**Execution Environment:** Node.js v22+, Express REST Engine, React 18 / Vite, SQLite / PostgreSQL  

---

## Table of Contents

1. [Template Specification (Doc: T_01)](#template-specification)
2. [Test Suite Summary & Traceability Matrix](#test-suite-summary)
3. [Test Case #1.1 (Simple): Multi-Role Authentication via Fast-Access Gateway](#test-case-11-simple-multi-role-authentication-via-fast-access-gateway)
4. [Test Case #1.2 (Complex): Authentication Failure Handling & Session Validation](#test-case-12-complex-authentication-failure-handling--session-validation)
5. [Test Case #2.1 (Simple): Citizen Registration & 14-Digit ABHA/UHID Issuance](#test-case-21-simple-citizen-registration--14-digit-abhauhid-issuance)
6. [Test Case #2.2 (Complex): Patient OPD Token Allotment with Priority Triage](#test-case-22-complex-patient-opd-token-allotment-with-priority-triage)
7. [Test Case #3.1 (Simple): Doctor Full-Screen Digital Tablet Stylus Pad & Quick Stamp Insertion](#test-case-31-simple-doctor-full-screen-digital-tablet-stylus-pad--quick-stamp-insertion)
8. [Test Case #3.2 (Complex): Doctor Clinical Consultation with Allergy Alert, Historical Record Inspection & Digitally Inked Rx Finalization](#test-case-32-complex-doctor-clinical-consultation-with-allergy-alert-historical-record-inspection--digitally-inked-rx-finalization)
9. [Test Case #4.1 (Simple): Diagnostic Lab Sample Collection & Parameter Result Entry](#test-case-41-simple-diagnostic-lab-sample-collection--parameter-result-entry)
10. [Test Case #4.2 (Complex): Lab Test Abnormal Range Highlighting & Doctor Online Consultation Sync](#test-case-42-complex-lab-test-abnormal-range-highlighting--doctor-online-consultation-sync)
11. [Test Case #5.1 (Simple): Pharmacy Prescription Lookup & Digital Drug Dispensation](#test-case-51-simple-pharmacy-prescription-lookup--digital-drug-dispensation)
12. [Test Case #5.2 (Complex): Pharmacy Drug Dispensing with Batch Validation & Inventory Deduction](#test-case-52-complex-pharmacy-drug-dispensing-with-batch-validation--inventory-deduction)
13. [Test Case #6.1 (Simple): Citizen ABHA Health Card Download & Prescription Viewer](#test-case-61-simple-citizen-abha-health-card-download--prescription-viewer)
14. [Test Case #7.1 (Complex): End-to-End Longitudinal Paperless Continuum of Care Workflow](#test-case-71-complex-end-to-end-longitudinal-paperless-continuum-of-care-workflow)

---

## Template Specification

Each test case adheres strictly to **Dr. Ghazy Assassa's Software Engineering Test Case Template (Doc: T_01)**:
- **Header Block:** Test Case #, Test Case Name, System, Subsystem, Designed by, Design Date, Executed by, Execution Date, Short Description.
- **Pre-conditions:** Prerequisites required before running test steps.
- **Steps Table:** Numbered sequence with Action, Expected System Response, Pass/Fail, and Comments.
- **Post-conditions:** System state updates, database records created, and side effects.
- **Test Strategy / Conditions:** Identifies Happy Path, Alternative Scenarios, and Failure Conditions.

---

## Test Suite Summary

| Test Case # | Subsystem | Test Case Name | Complexity | Primary Feature Tested |
|---|---|---|---|---|
| **TC-1.1** | Auth | Multi-Role Authentication | Simple | 1-Click Fast Gateway for 7 Portals |
| **TC-1.2** | Auth | Auth Failure & Role Guard | Complex | Invalid credentials, unauthorized route access |
| **TC-2.1** | Reception | Citizen ABHA/UHID Registration | Simple | 14-digit UHID generation & Health Card |
| **TC-2.2** | Reception | OPD Queue Token Allotment | Complex | Chamber allotment, triage priority tagging |
| **TC-3.1** | Doctor | Tablet Pad Full Screen & Stamps | Simple | Full-screen canvas & 15px Quick Stamps |
| **TC-3.2** | Doctor | Stylus Prescription & Records | Complex | Freehand inking, allergy alerts, past reports |
| **TC-4.1** | Laboratory | Diagnostic Sample Collection | Simple | Test order pickup & parameter logging |
| **TC-4.2** | Laboratory | Panic Range & Cloud Sync | Complex | Auto-calculation, High/Low flags, Dr review |
| **TC-5.1** | Pharmacy | Prescription Drug Dispensation | Simple | UHID search & instant dispensation |
| **TC-5.2** | Pharmacy | Batch Inventory & Stock Alert | Complex | Batch allotment, stock decrement, reorder alert |
| **TC-6.1** | Patient | ABHA Health Card & History | Simple | QR card generation, timeline records review |
| **TC-7.1** | Integration | End-to-End Paperless Workflow | Complex | Reception ➔ Doctor ➔ Lab ➔ Pharmacy ➔ Patient |

---

<!-- TEST CASE 1.1 -->
## Test Case #1.1 (Simple): Multi-Role Authentication via Fast-Access Gateway

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-1.1 | **Test Case Name:** | Multi-Role Authentication Fast-Access Gateway |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Authentication (`/login`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Automation Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Verify that users can authenticate seamlessly through role-specific credentials and 1-Click demo authentication cards. | | |

### Pre-conditions
1. MediLink Central Server is running on `http://localhost:5001`.
2. Vite Frontend client is running and accessible on `http://localhost:3000`.
3. Database contains pre-seeded demo users for all 7 roles (Doctor, Reception, Patient, Pharmacy, Lab, Hospital Admin, Super Admin).
4. Web browser is opened at `http://localhost:3000/login`.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Navigate to `http://localhost:3000/login` | The system renders the unified MediLink Gateway with 7 distinct role cards (Reception, Doctor, Patient, Pharmacy, Lab, Hospital Admin, Super Admin). | Pass | Verified |
| **2** | Click on the **Doctor Portal** card (`dr.rajesh@aiims.edu`) | The system loads the Doctor login modal pre-filled with demo credentials and displays doctor privileges. | Pass | Verified |
| **3** | Click the **Login to Doctor Portal** button | 1. System authenticates credentials against `/api/auth/login`.<br>2. Returns JSON Web Token (JWT) and user profile.<br>3. Redirects user to `/doctor`. | Pass | Verified |
| **4** | Inspect Doctor Portal top navbar | Doctor portal header displays: `Dr. Rajesh Sharma • General Medicine (OPD Chamber 102)`. | Pass | Verified |
| **5** | Check post-condition 1 | Authenticated user session persisted in `localStorage`. | Pass | Verified |

### Post-conditions
1. Active session token stored in browser `localStorage` under key `medilink_user`.
2. Doctor chamber queue is loaded into memory.

*Test Type: Happy Path | Automated & Manual*

---

<!-- TEST CASE 1.2 -->
## Test Case #1.2 (Complex): Authentication Failure Handling & Session Validation

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-1.2 | **Test Case Name:** | Auth Failure Handling & Protected Route Guard |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Authentication & Security |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Automation Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Test login validation with erroneous credentials, empty fields, and unauthorized direct URL access attempts. | | |

### Pre-conditions
1. Web browser is in Incognito/Private mode with cleared `localStorage`.
2. User is currently unauthenticated.
3. System displays the login page `http://localhost:3000/login`.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Click on **Doctor Portal** login card | Login modal opens with email input field. | Pass | Verified |
| **2** | Enter invalid email `unknown.doctor@fake.com` with password `WrongPassword123` | Form inputs accept text without crashing. | Pass | Verified |
| **3** | Click the **Login** submit button | 1. System sends POST to `/api/auth/login`.<br>2. API responds with HTTP status `401 Unauthorized`.<br>3. System displays error notification: `"Invalid email or password"`. | Pass | Verified |
| **4** | Check post-condition 1 | No session token is saved in `localStorage`. | Pass | Verified |
| **5** | Leave email field blank and click **Login** | Client-side validation prompts: `"Please enter your registered email"`. Form submission blocked. | Pass | Verified |
| **6** | In browser URL address bar, directly navigate to protected route `http://localhost:3000/doctor` without logging in | Route guard intercepts unauthenticated request and immediately redirects back to `/login` with notification. | Pass | Verified |
| **7** | Check post-condition 2 | Unauthorized user is prevented from viewing patient records. | Pass | Verified |

### Post-conditions
1. `localStorage.getItem('medilink_user')` remains `null`.
2. Protected OPD patient records and doctor consultations are inaccessible.

*Test Type: Negative / Boundary Test & Security Route Guard*

---

<!-- TEST CASE 2.1 -->
## Test Case #2.1 (Simple): Citizen Registration & 14-Digit ABHA/UHID Issuance

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-2.1 | **Test Case Name:** | Citizen Registration & 14-Digit ABHA / UHID Issuance |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Reception Desk (`/reception`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Front Desk Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Verify reception staff can register a new citizen, assign a unique 14-digit UHID conforming to ABDM format, and preview the QR Health Card. | | |

### Pre-conditions
1. Receptionist logged in at `http://localhost:3000/reception`.
2. Citizen arrives at front desk with demographic details (Aadhaar, Full Name, DOB, Phone).
3. System displays the "New Patient Registration" form.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Enter Full Name: `"Amit Kumar"`, Gender: `"Male"`, DOB: `"1992-05-14"` (Age: 32) | Form fields populate correctly. Age is calculated automatically. | Pass | Verified |
| **2** | Enter Mobile Number: `"+91 98765 43210"`, Blood Group: `"B+"`, Emergency Contact: `"+91 98765 00000"` | Input masks and phone validations succeed. | Pass | Verified |
| **3** | Enter Allergies: `"Penicillin, Sulfa drugs"`, Chronic Conditions: `"None"` | Medical alert tags formatted in alert color. | Pass | Verified |
| **4** | Click **"Generate UHID & Register Citizen"** button | 1. POST request sent to `/api/patients`.<br>2. System generates unique 14-digit UHID formatted as `91-XXXX-XXXX-XXXX`.<br>3. Displays registration success modal. | Pass | Verified |
| **5** | Click **"View Digital ABHA Health Card"** | System renders official ABHA Health Card with QR Code, Barcode, National Emblem banner, and citizen demographics. | Pass | Verified |
| **6** | Check post-condition 1 | New patient record is committed to `patients` database table. | Pass | Verified |

### Post-conditions
1. New patient row exists in `patients` table with generated UHID `91-XXXX-XXXX-XXXX`.
2. Citizen is immediately searchable nationwide across all 7 MediLink portals.

*Test Type: Happy Path | ABDM Compliance Test*

---

<!-- TEST CASE 2.2 -->
## Test Case #2.2 (Complex): Patient OPD Token Allotment with Priority Triage

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-2.2 | **Test Case Name:** | OPD Queue Token Allotment with Priority Triage |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Reception Desk (`/reception`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Front Desk Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Test issuing an OPD appointment token for a registered citizen, assigning doctor chamber, and validating queue re-ordering based on emergency priority. | | |

### Pre-conditions
1. Receptionist logged in at `http://localhost:3000/reception`.
2. Patient Rahul Sharma (UHID: `91-4521-8890-1234`) exists in database.
3. Doctor Dr. Rajesh Sharma (General Medicine, Chamber 102) is on duty.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Switch to **"Book OPD Appointment"** tab | Appointment booking form is displayed with Department and Doctor selection menus. | Pass | Verified |
| **2** | Enter Patient UHID: `91-4521-8890-1234` in lookup field | Patient details card automatically resolves: `"Rahul Sharma, Male, 34 yrs"`. | Pass | Verified |
| **3** | Select Department: `"General Medicine"`, Doctor: `"Dr. Rajesh Sharma (Chamber 102)"` | Department doctors list loads dynamically. | Pass | Verified |
| **4** | Enter Chief Symptoms: `"High fever since 3 days, acute body pain"` | Symptoms input recorded. | Pass | Verified |
| **5** | Select Priority: `"Urgent"` | Priority badge turns warning yellow (`badge-warning`). | Pass | Verified |
| **6** | Click **"Allot OPD Token & Queue Patient"** button | 1. System issues unique Token Number: `OPD-GEN-101`.<br>2. Displays token printable receipt card with Doctor Chamber 102. | Pass | Verified |
| **7** | Check post-condition 1 | Appointment saved with status `'Waiting'` and priority `'Urgent'`. | Pass | Verified |
| **8** | Now repeat with another patient, selecting Priority: `"Emergency"` | Token `OPD-GEN-102` issued with priority `'Emergency'`. | Pass | Verified |
| **9** | Open Doctor Queue inspector | The Emergency patient (`OPD-GEN-102`) is automatically sorted to the top of the waiting queue ahead of Normal patients. | Pass | Verified |
| **10** | Check post-condition 2 | Priority triage queue ordering strictly verified in database. | Pass | Verified |

### Post-conditions
1. Appointment record created in `appointments` table with `status = 'Waiting'`.
2. Doctor's queue query (`/api/doctors/:doctorId/queue`) returns emergency tokens ordered by priority weight (Emergency: 1, Urgent: 2, Normal: 3).

*Test Type: Happy Path & Triage Prioritization Algorithm*

---

<!-- TEST CASE 3.1 -->
## Test Case #3.1 (Simple): Doctor Full-Screen Digital Tablet Stylus Pad & Quick Stamp Insertion

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-3.1 | **Test Case Name:** | Tablet Stylus Pad Full Screen & Quick Stamps Sizing |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Doctor Consultation (`/doctor`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Clinical Software Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Verify that clicking "Open Tablet Pad" launches the prescription pad in Full Screen mode and clicking Quick Stamps prints readable 15px text sequentially line-by-line. | | |

### Pre-conditions
1. Doctor Dr. Rajesh Sharma logged in at `http://localhost:3000/doctor`.
2. Patient Rahul Sharma (`OPD-GEN-101`, UHID: `91-4521-8890-1234`) is in the Waiting Queue.
3. Stylus prescription pad component is initialized.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | In the OPD Queue table, click **"Open Tablet Pad"** for Rahul Sharma | 1. Doctor consultation tab activates.<br>2. Tablet pad launches in **Full Screen mode** (`isFullScreen: true`), filling 100vw and 100vh.<br>3. Patient banner displays: Rahul Sharma (Male, 34y), UHID, Token #OPD-GEN-101, and Penicillin Allergy Alert.<br>4. High-DPI canvas initializes with 32px lined paper grid. | Pass | Verified |
| **2** | Click Quick Stamp: `+ Tab Dolo 650mg 1-0-1 (After Food) x 5 days` | Stamp text appears on Line 1 of the lined paper at exact **15px readable font size** (`• Tab Dolo 650mg 1-0-1 (After Food) x 5 days`) in bold ink. | Pass | Verified |
| **3** | Click Quick Stamp: `+ Cap Augmentin 625mg 1-0-1 (After Food) x 5 days` | Stamp text prints neatly on Line 2 directly below Line 1, matching the notebook ruling. | Pass | Verified |
| **4** | Click Quick Stamp: `+ Tab Pantocid 40mg 1-0-0 (Before Food - खाली पेट) x 7 days` | Stamp text prints neatly on Line 3. No text overlapping occurs. | Pass | Verified |
| **5** | Click the **"Undo (3)"** button on the toolbar | Line 3 stamp is removed. Canvas restores previous state showing 2 lines. History counter decrements to 2. | Pass | Verified |
| **6** | Click the **"Windowed"** toggle button in the top right | The pad smoothly transitions from Full Screen (100vh) to windowed embedded view. Button text changes to `"Full Screen"`. | Pass | Verified |
| **7** | Click the **"Full Screen"** button again | Pad expands back into full-viewport immersion without erasing handwritten lines or stamps. | Pass | Verified |
| **8** | Check post-condition 1 | Canvas state intact with high-resolution drawing buffer. | Pass | Verified |

### Post-conditions
1. Canvas contains high-resolution pixel data corresponding to the selected stamps and canvas lines.
2. Full Screen toggle state does not reset drawing history.

*Test Type: Happy Path & UI/UX Viewport Scaling*

---

<!-- TEST CASE 3.2 -->
## Test Case #3.2 (Complex): Doctor Clinical Consultation with Allergy Alert, Historical Record Inspection & Digitally Inked Rx Finalization

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-3.2 | **Test Case Name:** | Stylus Inking, Allergy Alert, History Inspection & Finalize Rx |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Doctor Consultation (`/doctor`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Clinical Software Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Test complete clinical consultation workflow: observing allergy warning, inspecting past patient records without losing canvas state, freehand stylus drawing, and issuing final digitally inked prescription. | | |

### Pre-conditions
1. Doctor is inside the Full Screen Tablet Stylus Pad for patient Rahul Sharma (UHID: `91-4521-8890-1234`).
2. Patient has a known allergy: `Penicillin (Causes rash)`.
3. Patient has previous diagnostic reports stored in the database.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Inspect tablet header alert banner | Bright red allergy badge is prominently visible: `⚠️ Allergy Alert: Penicillin (Causes rash)`. | Pass | Verified |
| **2** | Click **"Check Previous Reports"** modal button | Patient History Inspector modal overlays smoothly on top of consultation without closing the tablet pad. | Pass | Verified |
| **3** | Review past lab reports (CBC, HbA1c) and past consultation notes | Doctor reviews historical parameters. Modal renders complete timeline. | Pass | Verified |
| **4** | Click **"Close Modal"** | Modal closes. Doctor returns to the tablet pad. Existing canvas strokes and stamps remain 100% preserved. | Pass | Verified |
| **5** | Select **"Doctor Navy Blue"** ink color from palette | Pen active indicator updates with glowing blue ring. Tool mode set to `pen`. | Pass | Verified |
| **6** | Use mouse / stylus touch to write freehand clinical notes and signature on the canvas | Smooth, pressure-sensitive strokes are rendered in navy blue on the canvas without lag. | Pass | Verified |
| **7** | Select **"Highlighter"** tool and drag over a key line | Semi-transparent yellow highlight stroke (`rgba(250, 204, 21, 0.4)`) is overlaid without obscuring underlying text. | Pass | Verified |
| **8** | Select **"Eraser"** tool and swipe over an unwanted stroke | White eraser strokes clear the touched area cleanly. | Pass | Verified |
| **9** | Click **"Finalize & Issue Stylus Prescription"** button | 1. Button changes to `"Saving Prescription..."` with spinner.<br>2. Canvas exports high-resolution Base64 PNG data URL.<br>3. POST request sent to `/api/prescriptions` with `handwritten_image_data`.<br>4. API commits prescription record and marks appointment `Completed`.<br>5. Doctor is returned to OPD queue with success confirmation. | Pass | Verified |
| **10** | Check post-conditions 1 & 2 | Prescription row created with image data; appointment removed from waiting queue. | Pass | Verified |

### Post-conditions
1. `prescriptions` table has a new record with `handwritten_image_data` containing the doctor's authentic digital ink drawing.
2. Appointment status for Rahul Sharma changes to `'Completed'`.
3. Prescription is immediately accessible in Pharmacy and Patient Portals.

*Test Type: Happy Path, Multimodal Interaction & Data Integrity*

---

<!-- TEST CASE 4.1 -->
## Test Case #4.1 (Simple): Diagnostic Lab Sample Collection & Parameter Result Entry

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-4.1 | **Test Case Name:** | Diagnostic Lab Sample Collection & Parameter Entry |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Diagnostic Laboratory (`/laboratory`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Pathologist Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Verify laboratory pathologist can search test orders by UHID, update sample status to Collected, and input diagnostic test parameters. | | |

### Pre-conditions
1. Pathologist logged in at `http://localhost:3000/laboratory`.
2. Active diagnostic requisition exists for Rahul Sharma (UHID: `91-4521-8890-1234`) for Complete Blood Count (CBC).
3. System displays the lab orders dashboard.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Enter Patient UHID `91-4521-8890-1234` in search bar | System filters and displays pending CBC test order (`order-cbc-101`) for Rahul Sharma. | Pass | Verified |
| **2** | Click **"Collect Sample"** button | Order status updates from `'Ordered'` to `'Sample Collected'`. Barcode identifier generated. | Pass | Verified |
| **3** | Click **"Enter Test Results"** button | Lab result parameter entry modal opens displaying standard reference ranges for CBC (Hemoglobin, WBC, Platelets, RBC). | Pass | Verified |
| **4** | Enter Hemoglobin: `14.2 g/dL`, WBC: `7,500 /uL`, Platelets: `250,000 /uL` | Values accepted. System validates parameters fall within normal reference intervals. | Pass | Verified |
| **5** | Click **"Publish & Sync Verified Report"** button | 1. PUT request sent to `/api/lab/orders/:id/results`.<br>2. Status updates to `'Completed'`.<br>3. Generates official digital laboratory diagnostic report. | Pass | Verified |
| **6** | Check post-condition 1 | Test order marked `Completed` and results stored in database. | Pass | Verified |

### Post-conditions
1. `lab_orders` record updated with `status = 'Completed'`, `results_json`, and verification timestamp.
2. Verified report becomes instantly accessible to Doctor and Patient without paper handling.

*Test Type: Happy Path | Diagnostic Accuracy*

---

<!-- TEST CASE 4.2 -->
## Test Case #4.2 (Complex): Lab Test Abnormal Range Highlighting & Doctor Online Consultation Sync

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-4.2 | **Test Case Name:** | Lab Abnormal Panic Values & Doctor Online Review |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Laboratory & Doctor Portal Sync |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Pathologist & Doctor Testers | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Test automated flagging of clinical panic values (e.g. critically low platelets), alert generation, and remote online consultation review by the doctor. | | |

### Pre-conditions
1. Pathologist is entering parameters for Dengue Serology & CBC for patient Priya Nair (`91-7890-3412-5678`).
2. Standard reference range for Platelets is `150,000 - 450,000 /uL`.
3. Doctor Dr. Rajesh Sharma has active session in Doctor Portal.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | In the parameter form, enter Platelet Count: `38,000` (Critically Low) | System instantly displays a red alert badge: `CRITICAL LOW (Panic Range: < 50,000)` with visual warning indicator. | Pass | Verified |
| **2** | Enter NS1 Antigen: `"Positive"` | System tags parameter with red badge: `Reactive / Abnormal`. | Pass | Verified |
| **3** | Enter Pathologist Notes: `"Urgent clinical correlation advised. Thrombocytopenia observed."` | Clinical impression recorded. | Pass | Verified |
| **4** | Click **"Publish Critical Report"** button | Report published with high-priority status flag. System emits instant notification. | Pass | Verified |
| **5** | Switch to **Doctor Portal** at `http://localhost:3000/doctor` and click **"Online Lab Reviews"** tab | Doctor portal displays Priya Nair's test with prominent red tag: `⚠️ Abnormal Values Detected`. | Pass | Verified |
| **6** | Click **"Review Online & Give Advice"** | Full interactive diagnostic report modal opens showing highlighted abnormal values and pathologist remarks. | Pass | Verified |
| **7** | Type Doctor's Clinical Advice: `"Immediate admission to Day Care for platelet monitoring & IV hydration."` and click **"Send Online Advice"** | Advice appended to the official cloud record. Patient receives SMS/Portal notification without requiring physical OPD visit. | Pass | Verified |
| **8** | Check post-conditions 1 & 2 | Both lab report and online follow-up consultation advice stored in database. | Pass | Verified |

### Post-conditions
1. Panic range flags saved in `lab_orders.results_json`.
2. Doctor online advice logged and linked to patient's national health record.

*Test Type: Boundary Value Analysis, Panic Alerting & Inter-Portal Synchronization*

---

<!-- TEST CASE 5.1 -->
## Test Case #5.1 (Simple): Pharmacy Prescription Lookup & Digital Drug Dispensation

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-5.1 | **Test Case Name:** | Pharmacy Prescription Lookup & Drug Dispensation |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Medical Store / Pharmacy (`/pharmacy`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Pharmacist Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Test pharmacist searching prescriptions by Patient UHID, verifying digitally inked stylus prescriptions, and marking medications as dispensed. | | |

### Pre-conditions
1. Pharmacist logged in at `http://localhost:3000/pharmacy`.
2. Patient Rahul Sharma (UHID: `91-4521-8890-1234`) has an active prescription issued by Dr. Rajesh Sharma.
3. Pharmacy inventory contains adequate stock of prescribed drugs.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Enter Patient UHID: `91-4521-8890-1234` in prescription search bar | System retrieves active prescription record matching Rahul Sharma. | Pass | Verified |
| **2** | Click **"Inspect Doctor Prescription"** button | Prescription Modal opens displaying doctor's authentic handwritten stylus canvas drawing and prescribed items. | Pass | Verified |
| **3** | Verify medicines: `Tab Dolo 650mg`, `Tab Pantocid 40mg` | Medicines listed with formulation, dosage, and duration. Status shows `"Pending"`. | Pass | Verified |
| **4** | Click **"Dispense Prescription"** button | 1. PUT request sent to `/api/pharmacy/dispense`.<br>2. Status updates to `"Dispensed"`.<br>3. Pharmacist name and timestamp recorded.<br>4. Dispense confirmation badge turns green. | Pass | Verified |
| **5** | Check post-condition 1 | Prescription item dispense status updated in database. | Pass | Verified |

### Post-conditions
1. `prescription_items` table updated with `dispense_status = 'Dispensed'`.
2. Patient receives notification that medication has been dispensed.

*Test Type: Happy Path | Paperless Dispensation*

---

<!-- TEST CASE 5.2 -->
## Test Case #5.2 (Complex): Pharmacy Drug Dispensing with Batch Validation & Inventory Deduction

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-5.2 | **Test Case Name:** | Batch Expiry Validation & Inventory Stock Depletion |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Pharmacy Inventory (`/pharmacy`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Pharmacist Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Verify automated inventory stock deduction upon dispensing, batch number tracking, expiry prevention, and low-stock reorder triggers. | | |

### Pre-conditions
1. Current stock of `Tab Dolo 650mg` in pharmacy inventory is `15 units` (Reorder threshold: 20 units).
2. Batch `DL-9082` has expiry date in 2027 (Valid).
3. Another batch `DL-1100` is past expiry date (Expired).

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Select medication `Tab Dolo 650mg` for dispensing | System displays available batch selector. | Pass | Verified |
| **2** | Attempt to select expired batch `DL-1100` | System blocks selection with alert: `"Cannot dispense expired drug batch (Expired on 10/2026)"`. | Pass | Verified |
| **3** | Select valid batch `DL-9082` and enter quantity: `10 units` | Batch validated successfully. System prepares inventory deduction. | Pass | Verified |
| **4** | Confirm dispensing transaction | 1. Inventory stock decrements from `15` to `5 units`.<br>2. System identifies current stock (5) is below reorder threshold (20).<br>3. Automated warning badge appears: `⚠️ Low Stock Alert: Reorder Required`. | Pass | Verified |
| **5** | Check post-conditions 1 & 2 | Inventory stock updated; low-stock trigger activated. | Pass | Verified |

### Post-conditions
1. `medicines_inventory` record for `Tab Dolo 650mg` has updated `stock_quantity = 5`.
2. Low stock alert logged in Hospital Administration supply chain dashboard.

*Test Type: Boundary Condition, Inventory Integrity & Drug Safety Validation*

---

<!-- TEST CASE 6.1 -->
## Test Case #6.1 (Simple): Citizen ABHA Health Card Download & Prescription Viewer

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-6.1 | **Test Case Name:** | Citizen Health Card Download & Prescription Viewer |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Patient Health Locker (`/patient`) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Citizen / Patient Tester | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 1 | **Status:** | Passed |
| **Short Description:** | Test patient logging in with 14-digit UHID, viewing digital ABHA Health Card, and inspecting longitudinal prescription history. | | |

### Pre-conditions
1. Patient Rahul Sharma arrives at `http://localhost:3000/patient`.
2. Valid 14-digit UHID is `91-4521-8890-1234`.
3. Patient has previous prescriptions and health card generated in the database.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | Enter UHID `91-4521-8890-1234` and click **"Access Health Locker"** | Patient Health Locker dashboard opens showing welcome banner for Rahul Sharma. | Pass | Verified |
| **2** | Click **"View & Print Official ABHA Health Card"** button | Digital Health Card modal opens with official Government of India / ABDM styling, QR Code, Barcode, Blood Group `B+`, and UHID. | Pass | Verified |
| **3** | Click **"Print / Download PDF"** button | Browser print dialog opens with print-optimized CSS styles hiding unnecessary navigation bars. | Pass | Verified |
| **4** | Close modal and navigate to **"My Prescriptions"** tab | Chronological list of issued prescriptions appears with Doctor Name, Hospital, Date, and Diagnosis. | Pass | Verified |
| **5** | Click **"View Prescription"** on the latest consultation | Prescription modal opens rendering the doctor's authentic stylus handwriting image and dispense status. | Pass | Verified |
| **6** | Check post-condition 1 | Patient audit log records access event. | Pass | Verified |

### Post-conditions
1. Audit log entry recorded in `audit_logs` tracking citizen self-service record view.
2. Zero data leakage across different patient UHIDs.

*Test Type: Happy Path | Patient Empowerment & Privacy Test*

---

<!-- TEST CASE 7.1 -->
## Test Case #7.1 (Complex): End-to-End Longitudinal Paperless Continuum of Care Workflow

| Field | Details | Field | Details |
|:---|:---|:---|:---|
| **Test Case #:** | TC-7.1 | **Test Case Name:** | End-to-End Paperless Continuum of Care Workflow |
| **System:** | MediLink Healthcare Platform | **Subsystem:** | Cross-Portal Integration (Full Ecosystem) |
| **Designed by:** | QA Lead / SE Team | **Design Date:** | 30/10/2026 |
| **Executed by:** | Lead QA Engineer | **Execution Date:** | 30/10/2026 |
| **Page:** | Page 1 of 2 | **Status:** | Passed |
| **Short Description:** | Validate the complete paperless lifecycle of a patient across 5 portals: Reception (Registration & Token) ➔ Doctor (Full-Screen Stylus Pad & Lab Order) ➔ Lab (Testing & Cloud Sync) ➔ Doctor (Online Review) ➔ Pharmacy (Dispensing) ➔ Patient Locker (Access). | | |

### Pre-conditions
1. All 7 MediLink portals are operational with active database connectivity.
2. Demo hospital AIIMS New Delhi is onboarded with Doctor Dr. Rajesh Sharma.
3. Test citizen "Vikram Malhotra" arrives at the hospital for care.

### Step Actions and Expected System Response

| Step | Action | Expected System Response | Pass / Fail | Comment |
|:---:|:---|:---|:---:|:---|
| **1** | **[Reception Portal]** Register citizen "Vikram Malhotra", Age 45, Gender Male, Symptoms: "Acute chest pain & fever" | 14-digit UHID `91-6677-8899-0011` generated with QR Health Card. | Pass | Verified |
| **2** | **[Reception Portal]** Assign to Dr. Rajesh Sharma with Priority: `"Emergency"` | Token `OPD-GEN-105` generated. Patient enters doctor chamber queue. | Pass | Verified |
| **3** | **[Doctor Portal]** Dr. Rajesh Sharma opens Waiting Queue | Vikram Malhotra appears at top of queue with red `Emergency` badge. | Pass | Verified |
| **4** | **[Doctor Portal]** Click **"Open Tablet Pad"** | Tablet prescription pad opens in **Full Screen mode**. Patient demographics and alert tags displayed. | Pass | Verified |
| **5** | **[Doctor Portal]** Click Quick Stamps (`+ Tab Dolo 650mg`, `+ Advised: CBC, ESR, Blood Sugar`) and sign canvas with Stylus Pen | Text prints neatly in 15px font on ruled lines. Authentic stylus signature inked. | Pass | Verified |
| **6** | **[Doctor Portal]** Click **"Finalize & Issue Stylus Prescription"** | Prescription saved with Base64 drawing. Appointment marked Completed. Lab order dispatched automatically. | Pass | Verified |
| **7** | **[Laboratory Portal]** Pathologist searches UHID `91-6677-8899-0011` | Pending CBC & Blood Sugar order retrieved. | Pass | Verified |
| **8** | **[Laboratory Portal]** Collect blood sample, enter parameters, and click **"Publish & Sync Verified Report"** | Results stored in database. Cloud synchronization alert broadcasted. | Pass | Verified |
| **9** | **[Doctor Portal]** Doctor checks **"Online Lab Reviews"** tab | Newly published report is retrieved instantly without physical paper transfer. Doctor sends online clearance advice. | Pass | Verified |
| **10** | **[Pharmacy Portal]** Pharmacist looks up UHID `91-6677-8899-0011` | Doctor's handwritten e-prescription displayed. Click **"Dispense"** deducts stock and completes dispensation. | Pass | Verified |
| **11** | **[Patient Portal]** Vikram Malhotra logs into Patient Locker | Patient views issued digital Health Card, doctor's stylus prescription, and verified lab report on phone. | Pass | Verified |
| **12** | Check post-conditions 1 to 4 | Complete audit trail validated across all 5 subsystem databases. | Pass | Verified |

### Post-conditions
1. Zero paper documents created or transferred across the entire healthcare continuum.
2. Complete audit trail logged in `audit_logs` tracking timestamp, user ID, role, and action for each phase.
3. Patient medical history is unified and accessible nationwide via the 14-digit UHID.
4. Hospital KPIs (footfall, queue wait time, turnaround time) updated in Hospital Admin portal.

*Test Type: End-to-End System Integration, ABDM Compliance & Continuum of Care*

---

## Sign-off & Approvals

| Role | Name | Signature | Date |
|---|---|---|---|
| **Software Engineering Lead** | Dr. Ghazy Assassa (Methodology Lead) | *Approved* | 30/10/2026 |
| **Lead Quality Assurance Engineer** | QA Team MediLink | *Verified & Executed* | 30/10/2026 |
| **Medical Informatics Consultant** | Dr. Rajesh Sharma (Clinical Lead) | *Clinically Approved* | 30/10/2026 |
