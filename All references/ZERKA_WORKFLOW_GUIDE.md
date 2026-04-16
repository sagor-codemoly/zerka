# Zerka – User Journey & Workflow Guide

> **For: Development team migration**
> **Date: 2026-04-15**
> **Version: 1.0**

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Complete User Flow](#2-complete-user-flow)
3. [All User Actions](#3-all-user-actions)
4. [Form Logic & Validations](#4-form-logic--validations)
5. [Admin Capabilities](#5-admin-capabilities)
6. [Technical Conditions & Compliance](#6-technical-conditions--compliance)
7. [Role-Based UI Differences](#7-role-based-ui-differences)

---

## 1. Architecture Overview

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, TypeScript 5, Tailwind CSS v3 |
| Backend | Supabase (Auth, PostgreSQL, Storage, Edge Functions) |
| PDF Generation | jsPDF (client-side) |
| Design System | iOS Settings-style, Apple HIG |
| Languages | Swedish (default), English, Arabic |
| Authentication | Supabase Auth (email/password) |

**Key principle:** Single-page app. All navigation is state-based within `Index.tsx` (no React Router sub-routes for the main app). Only `/admin` is a separate route.

---

## 2. Complete User Flow

### 2.1 Unauthenticated User

```
Landing (Auth.tsx)
├── Login Form → email + password → Home Screen
└── Register Form → personal details + GDPR consent → email verification → Login
```

### 2.2 Authenticated User – Home Screen

The Home Screen (`HomeScreen.tsx`) is the main hub. It shows grouped iOS-style menu items:

```
HOME SCREEN
├── BEHANDLING (Treatment)
│   ├── "Ny behandling" → TreatmentWizard (8-step wizard)
│   ├── "Ny konsultation" → ConsultationWizard (6-step wizard)
│   └── "Dina kunder" → ClientList → ClientDetail (tabbed card)
│
├── KONTROLLER (Inspections)
│   ├── "Leveranskontroll" → DeliveryRegister → StepWizard (5-step delivery inspection)
│   └── "Funktionskontroll" → FunctionalCheckRegister → FunctionalCheckWizard
│
├── REGISTER
│   └── "Dina maskiner" → DeviceList → DeviceDetail / DeviceForm
│
└── UTSEENDE (Appearance)
    └── Light / Dark / System theme toggle
```

### 2.3 Treatment Wizard (Full Flow)

**Entry points:** Home Screen → "Ny behandling" OR Client Card → "Ny behandling"

```
Step 1: SELECT CLIENT
  └── Search existing clients OR create new inline

Step 2: TREATMENT TYPE & SKIN TYPE
  ├── Select treatment type (dropdown, 10 predefined + "Annat")
  ├── Select treatment areas (multi-select, 22 body zones + "Övrigt")
  └── Select Fitzpatrick skin type (I–VI)

Step 3: CONTRAINDICATIONS / PRE-ASSESSMENT
  ├── 15 yes/no contraindication questions
  ├── Medication free-text field
  ├── 6 information-given checkboxes (risks, alternatives, aftercare, results, sessions, cost)
  ├── "Check all" button for information checkboxes
  ├── Photography consent checkbox
  └── Risk assessment approval toggle

Step 4: CONSENT & SIGNATURE
  ├── Clinic name (text input)
  ├── Clinic org number (validated: exactly 10 digits)
  ├── Free-text notes
  └── Digital signature canvas (touch/mouse drawing)

Step 5: TREATMENT PARAMETERS
  ├── Practitioner name
  ├── Treatment occasion (text)
  ├── Date (max today)
  ├── Machine selection (from registered devices dropdown)
  ├── Wavelengths (multi-select from 22 common wavelengths + custom text)
  ├── Pulse count (select 1–6)
  ├── Cooling used (yes/no)
  ├── 5 parameter rows, each with "Recommended" and "Actual" dropdowns:
  │   ├── Energitäthet (Fluence): 1–400 J/cm²
  │   ├── Pulsenergi (Pulse energy): 1–1000 mJ
  │   ├── Spotstorlek (Spot size): 1–50 mm
  │   ├── Frekvens (Frequency): 1–20 Hz
  │   └── Pulsbredd (Pulse width): 0.1–600 ms/µs/ns/ps/s
  └── Pulse width unit selector (s, ms, µs, ns, ps)

Step 6: PHOTOS
  ├── Before photos (camera capture or file upload)
  └── After photos (camera capture or file upload)

Step 7: AFTERCARE
  ├── 9 aftercare checklist items with "Check all"
  └── Additional aftercare notes (free text)

Step 8: SUMMARY
  ├── Review all entered data
  ├── Generate PDF
  ├── Email PDF
  └── Finalize treatment
```

### 2.4 Consultation Wizard (Shorter Flow)

Same as Treatment Wizard but **without** Step 5 (treatment parameters) and Step 6 is before-photos only. Saved with `treatmentType` prefixed as `"Konsultation: ..."`.

```
Step 1: Select Client
Step 2: Treatment Type & Skin Type
Step 3: Contraindications
Step 4: Consent & Signature
Step 5: Photos (before only)
Step 6: Aftercare
```

### 2.5 Client Card (ClientDetail)

Accessed from: ClientList → tap client row

**5 tabs:**

| Tab | Content |
|-----|---------|
| **Info** | Name, DOB, phone, email, skin type, allergies, medical conditions, medications. Editable inline. |
| **Behandlingar** (Treatments) | List of treatments (excludes consultations). Tap → full detail view with PDF/email. |
| **Konsultationer** (Consultations) | List of consultation-type entries. Tap → detail view. |
| **Händelselogg** (Event Log) | Chronological list of all treatments + consent forms with delete capability. |
| **Kommentarer** (Notes) | Client personal notes display. |

**Treatment Detail View** (accessed by tapping a treatment):
- Client info summary
- Treatment parameters (type, area, date, practitioner, machine, wavelengths, parameter rows)
- Before/after photos (clickable → fullscreen zoom with download)
- Consent details (all checkbox states, contraindications, signature image)
- Comments and aftercare notes
- Actions: Download PDF, Email PDF, Delete treatment

### 2.6 Delivery Inspection (StepWizard)

**Purpose:** SSMFS 2026:1 §13-14 compliance – inspect new/used equipment upon delivery.

```
Step 0: BASIC INFO
  ├── Clinic name, organization, org number, address, room
  ├── Date, time, performed by
  ├── Inspection type (delivery/functional/combined)
  ├── Equipment type (laser/IPL/RF/EMF/ultrasound/combination/other)
  ├── Radiation source type (Class 4 laser, Class 3B, IPL, RF, etc.)
  ├── Wavelengths (multi-select)
  ├── Manufacturer, model, serial number
  ├── Supplier, delivery date, in-service date
  ├── Intended treatments (multi-select from 11 options)
  ├── Handpieces count
  ├── Used equipment? (yes/no → additional doc requirements)
  └── Recall check completed

Step 1: UNPACK & CHECK (checklist)
Step 2: START & TEST SAFETY (checklist)
Step 3: TEST FUNCTIONALITY (checklist)
Step 4: SUMMARY
  ├── Delivery result: Approved / Approved with remark / Not approved
  ├── Function result: same options
  ├── Use decision: May use / May use after action / Must not use
  ├── Final notes
  └── Save / generate report
```

### 2.7 Functional Check (FunctionalCheckWizard)

**Purpose:** Periodic/event-triggered equipment checks per SSMFS 2026:1.

```
Step 1: MACHINE INFO
  ├── Machine name
  ├── Serial number
  ├── Reason for check (dropdown: periodic, after repair, after incident, other)
  └── Service protocol uploaded (yes/no)

Step 2: CHECK QUESTIONS (9 yes/no)
  ├── Starts without error
  ├── No strange sounds
  ├── No abnormal vibrations
  ├── No leakage
  ├── Emergency stop works
  ├── Safety interlock works
  ├── Fires correctly
  ├── Energy level correct
  └── Cooling works

Step 3: RESULT
  ├── Overall result: Approved / Not approved
  ├── Deviation notes (free text)
  ├── Action taken (free text)
  └── Save → generates PDF, option to email
```

### 2.8 Device Register

**CRUD for medical devices** stored in `devices` table.

- **DeviceList:** Shows all registered devices with status badges
- **DeviceForm:** Add/edit device with fields for identity (manufacturer, model, serial, type), location, supplier, dates, intended treatments, certificates
- **DeviceDetail:** View device info, add actions (maintenance events), add deviations, change status (active/inactive/decommissioned), delete

---

## 3. All User Actions

| # | Action | Component | Persisted To |
|---|--------|-----------|-------------|
| 1 | Register account | Auth.tsx | auth.users + profiles + gdpr_consents |
| 2 | Login | Auth.tsx | Supabase Auth session |
| 3 | Create client | ClientForm.tsx | clients table |
| 4 | Edit client info | ClientDetail (InfoTab) | clients table |
| 5 | Delete client | ClientDetail | clients table (cascade) |
| 6 | Start treatment wizard | TreatmentWizard.tsx | — (in-memory until complete) |
| 7 | Digital signature (canvas draw) | SignatureCanvas | Stored as base64 dataURL in treatment |
| 8 | Upload before/after photos | TreatmentWizard (Step 6) | treatment-photos storage bucket + treatments.photos |
| 9 | Complete treatment | TreatmentWizard (Step 8) | treatments table + consent_forms table |
| 10 | Start consultation wizard | ConsultationWizard.tsx | — (in-memory until complete) |
| 11 | Complete consultation | ConsultationWizard | treatments table (type prefixed "Konsultation:") |
| 12 | View treatment detail | ClientDetail → selectedTreatment | Read-only |
| 13 | Generate treatment PDF | generateTreatmentPdf() | Client-side download |
| 14 | Email treatment PDF | shareViaEmail() | Opens mailto: with blob |
| 15 | Delete treatment | ClientDetail | treatments table |
| 16 | Delete consent form | ClientDetail (EventLog) | consent_forms table |
| 17 | Register new device | DeviceForm.tsx | devices table |
| 18 | Edit device | DeviceForm.tsx | devices table |
| 19 | Delete device | DeviceDetail.tsx | devices table |
| 20 | Change device status | DeviceDetail.tsx | devices table |
| 21 | Add device action/maintenance | DeviceDetail.tsx | devices.actions (JSONB) |
| 22 | Add device deviation | DeviceDetail.tsx | devices.deviations (JSONB) |
| 23 | Start delivery inspection | StepWizard.tsx | inspections table |
| 24 | Save inspection as draft | StepWizard.tsx | inspections table (is_draft=true) |
| 25 | Complete inspection | StepWizard.tsx | inspections table (is_draft=false) |
| 26 | Delete inspection | DeliveryRegister.tsx | inspections table |
| 27 | Start functional check | FunctionalCheckWizard.tsx | functional_checks table |
| 28 | Complete functional check | FunctionalCheckWizard.tsx | functional_checks table |
| 29 | Generate functional check PDF | FunctionalCheckWizard.tsx | Client-side download |
| 30 | Export client card PDF | ClientDetail → ExportActions | Client-side download |
| 31 | Change theme | HomeScreen | localStorage |
| 32 | Change language | HomeScreen | localStorage |
| 33 | Edit profile | ProfileSheet.tsx | profiles table |
| 34 | Sign out | ProfileSheet.tsx | Supabase Auth |

---

## 4. Form Logic & Validations

### 4.1 Registration Form (Auth.tsx)

| Field | Required | Validation |
|-------|----------|------------|
| First name | ✅ | Non-empty after trim |
| Last name | ✅ | Non-empty after trim |
| Company name | ✅ | Non-empty after trim |
| Org number | ✅ | Non-empty (format XXXXXX-XXXX recommended) |
| Email | ✅ | Valid email (HTML5 type="email") |
| Phone | ❌ | Optional |
| Password | ✅ | Min 6 characters |
| Confirm password | ✅ | Must match password |
| GDPR consent | ✅ | Must be checked. Submit button disabled until checked. |

**Post-registration:** GDPR consent record written to `gdpr_consents` table with version "1.0" and full legal text.

### 4.2 Treatment Wizard Validations (per step)

| Step | Can Proceed When |
|------|-----------------|
| 1 (Client) | A client is selected (`selectedClientId` is set) |
| 2 (Type) | Treatment type selected AND skin type selected |
| 3 (Contraindications) | All 6 info checkboxes checked AND risk assessment approved |
| 4 (Consent) | Signature drawn AND clinic name filled AND org number valid (if provided) |
| 5 (Treatment) | Always passable (no hard requirements) |
| 6 (Photos) | Always passable |
| 7 (Aftercare) | Always passable |
| 8 (Summary) | Finalize button enabled |

**Org number validation:** If provided, must contain exactly 10 digits (non-digit characters stripped before counting).

**Date field:** `max` attribute set to today's date (cannot select future dates).

**Wavelengths:** Multi-select toggle buttons, sorted low→high. Custom wavelength text field available.

**Parameters:** All use scrollable dropdown selects (not free text). Each has "Recommended" and "Actual" columns.

**Pre-fill logic:** When a treatment type is selected AND the client has a previous treatment of the same type, the following auto-populate:
- Machine model
- Wavelengths
- Parameter rows (recommended/actual values)
- Treatment areas

### 4.3 Contraindication Questions

15 yes/no questions (all must be answered). Answering "yes" adds the item to `preAssessment.contraindications[]`. Items:

1. Pregnancy or breastfeeding
2. Active infection in treatment area
3. Sunburn or recent sun exposure
4. Recent self-tanner / spray tan
5. Isotretinoin (Accutane) in last 6 months
6. Photosensitizing medication
7. Epilepsy
8. Pacemaker or metal implants
9. Keloid tendency
10. Active herpes in treatment area
11. Blood-thinning medication
12. Immunosuppressive treatment
13. Cancer history
14. Currently taking medication
15. Tattoo in treatment area

### 4.4 Aftercare Checklist

9 items, each is a checkbox:

1. Avoid direct sun exposure for 4+ weeks
2. Use SPF 50+ daily
3. Avoid hot baths/sauna/intense exercise for 48 hours
4. Apply soothing/moisturizing cream as needed
5. Contact clinic for unusual reactions (blisters, swelling, infection signs)
6. Don't pick/scratch treated area
7. Avoid makeup on treated area for 24 hours
8. Avoid self-tanner for 4 weeks
9. Side effects have been communicated

"Check all" button toggles all on/off.

### 4.5 Functional Check Validations

| Step | Validation |
|------|-----------|
| 1 (Machine info) | Machine name required |
| 2 (Check questions) | All 9 questions answered (not null) |
| 3 (Result) | Overall result selected |

### 4.6 Delivery Inspection Validations

Step 0 (Basic Info) has many fields. The wizard allows navigation between steps freely. Completion requires passing through summary step.

---

## 5. Admin Capabilities

### 5.1 Access

- Route: `/admin` (same app, guarded by role check)
- Role check: queries `user_roles` table for current user
- Required role: `admin` or `superadmin`
- Unauthorized users see "Åtkomst nekad" (Access denied) screen

### 5.2 Admin Dashboard Features

| Feature | Description | Role Required |
|---------|-------------|---------------|
| **User list** | View all registered users (profiles table) with name, company, org number, phone, address, registration date | admin |
| **User search** | Free-text search across name, company, org number, phone, address | admin |
| **City/address filter** | Filter users by city/address substring | admin |
| **Company filter** | Filter users by company name | admin |
| **User detail** | Click any user → expanded card with all profile fields + user_id | admin |
| **Excel/CSV export** | Export filtered user list as CSV (UTF-8 BOM, semicolon-separated). Columns: Förnamn, Efternamn, Företag, Org.nummer, Telefon, Adress, Registrerad | admin |
| **Stats cards** | Total users count, filtered users count | admin |
| **Admin management tab** | View all admins, add new admins by name search | superadmin |
| **Add admin** | Search by name → insert into user_roles with role='admin' | superadmin |

### 5.3 Admin Data Access (RLS)

Admins can read:
- All `profiles` (RLS policy: `has_role(auth.uid(), 'admin')` OR `has_role(auth.uid(), 'superadmin')`)
- All `gdpr_consents` (same policy)

Admins CANNOT read:
- Other users' clients, treatments, devices, inspections (no admin RLS policies on these tables)

### 5.4 Superadmin

- Initial superadmin: Andreas Tanzi (user_id: `bea38f61-...`)
- Superadmins can manage the `user_roles` table (insert/update/delete via RLS policy)
- Superadmins see an extra "Admins" tab in the admin panel

---

## 6. Technical Conditions & Compliance

### 6.1 SSMFS 2026:1 Compliance

The Swedish Radiation Safety Authority regulation SSMFS 2026:1 governs aesthetic laser/IPL equipment. The app implements:

**§15 – Equipment Register (devices table):**

Mandatory fields per device:
- Equipment type and radiation source type
- Manufacturer, model, serial number
- Supplier name
- Wavelengths
- Delivery date, in-service date
- Intended treatments
- Location (clinic, address, room)
- Status (active/inactive/decommissioned)
- Certificates
- Maintenance history (actions JSONB)
- Deviations log

**§13-14 – Inspection Requirements:**

Two inspection types implemented:

1. **Delivery Inspection (Leveranskontroll):** Required when equipment arrives. 5-step wizard covering:
   - Basic identification and documentation
   - Physical unpacking verification (checklist)
   - Safety system testing (checklist)
   - Functional testing (checklist)
   - Final assessment with approval status

2. **Functional Check (Funktionskontroll):** Required periodically or after events. Covers:
   - 9 functional verification questions
   - Reasons: periodic, after repair, after incident, other
   - Result: approved / not-approved
   - Deviation documentation and actions taken

**Inspection results use a 3-tier system:**
- `approved` – Equipment safe to use
- `approved-with-remark` – Safe with noted issues
- `not-approved` – Must not be used

**Use decisions:**
- `may-use` – Normal operation
- `may-use-after-action` – Requires corrective action first
- `must-not-use` – Equipment taken out of service

### 6.2 GDPR Compliance

- Consent collected at registration (checkbox + expandable full legal text)
- Consent record stored in `gdpr_consents` table with:
  - Version number ("1.0")
  - Full consent text
  - Timestamp
  - User ID
- Legal basis cited: Art 6.1a (consent) + Art 6.1f (legitimate interest)
- User rights documented in consent text (access, rectification, erasure, portability)
- 30-day deletion policy after account closure

### 6.3 Data Isolation (RLS)

Every data table uses Row-Level Security:
```sql
-- Pattern applied to: clients, treatments, consent_forms, devices, 
-- inspections, functional_checks, staff_members
USING (auth.uid() = user_id)        -- SELECT, UPDATE, DELETE
WITH CHECK (auth.uid() = user_id)   -- INSERT
```

Users can ONLY see and modify their own data. No cross-user data access.

### 6.4 Document Language Rule

**All generated documents (PDFs, reports, consent forms) are ALWAYS in Swedish**, regardless of the UI language setting. This is a hard requirement.

---

## 7. Role-Based UI Differences

### 7.1 Roles

Stored in `user_roles` table with enum `app_role`:

| Role | Description |
|------|-------------|
| `user` | Default (implicit – no row in user_roles needed) |
| `admin` | Can access /admin, view all profiles |
| `superadmin` | Admin + can manage other admins |

### 7.2 Role Checking

```sql
-- Security definer function (bypasses RLS)
CREATE FUNCTION has_role(_user_id uuid, _role app_role)
RETURNS boolean
SECURITY DEFINER
```

Used in RLS policies for `profiles` and `gdpr_consents` admin read access.

### 7.3 UI Differences by Role

| Feature | User | Admin | Superadmin |
|---------|------|-------|------------|
| Home screen | ✅ | ✅ | ✅ |
| Treatment wizard | ✅ | ✅ | ✅ |
| Consultation wizard | ✅ | ✅ | ✅ |
| Client management | ✅ Own only | ✅ Own only | ✅ Own only |
| Device register | ✅ Own only | ✅ Own only | ✅ Own only |
| Inspections | ✅ Own only | ✅ Own only | ✅ Own only |
| /admin route | ❌ "Access denied" | ✅ Users tab | ✅ Users + Admins tabs |
| View all profiles | ❌ | ✅ | ✅ |
| Export users CSV | ❌ | ✅ | ✅ |
| Manage admin roles | ❌ | ❌ | ✅ |

### 7.4 Profile Sheet

Available to all users via the avatar icon on home screen. Contains:
- View/edit profile (first name, last name, company, org number, phone, address, clinic name, manager name)
- Staff members management (add/remove)
- Sign out button

---

## Appendix A: Database Tables Summary

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| `profiles` | User business info | user_id, first_name, last_name, company_name, org_number, phone, address, clinic_name, manager_name |
| `clients` | Customer records | user_id, first_name, last_name, date_of_birth, phone, email, skin_type, allergies, medical_conditions, medications |
| `treatments` | Treatment records | user_id, client_id, date, treatment_type, treatment_area, wavelengths, settings (JSONB), photos (JSONB), practitioner_name |
| `consent_forms` | Consent records | user_id, client_id, treatment_type, informed_of_risks, client_signature, practitioner_name |
| `devices` | Equipment register | user_id, identity (JSONB), location (JSONB), status, certificates (JSONB), actions (JSONB), deviations (JSONB), history (JSONB) |
| `inspections` | Delivery inspections | user_id, basic_info (JSONB), steps (JSONB), delivery_result, function_result, use_decision, is_draft |
| `functional_checks` | Periodic checks | user_id, machine_name, serial_number, reason, check_data (JSONB), overall_result, deviation_notes, action_taken |
| `staff_members` | Clinic staff | user_id, first_name, last_name, title |
| `user_roles` | Admin roles | user_id, role (enum: admin/superadmin/user) |
| `gdpr_consents` | GDPR records | user_id, consent_version, consent_text, consented_at |

## Appendix B: Key File-to-Feature Map

| File | Feature |
|------|---------|
| `src/pages/Auth.tsx` | Login/Register + GDPR consent |
| `src/pages/Index.tsx` | Main app router (state-based navigation) |
| `src/pages/Admin.tsx` | Admin panel |
| `src/components/inspection/HomeScreen.tsx` | Home screen hub |
| `src/components/treatment/TreatmentWizard.tsx` | 8-step treatment flow (1333 lines) |
| `src/components/treatment/ConsultationWizard.tsx` | 6-step consultation flow (658 lines) |
| `src/components/client/ClientDetail.tsx` | Client card with 5 tabs (566 lines) |
| `src/components/client/ClientForm.tsx` | New client form |
| `src/components/client/ClientList.tsx` | Client list view |
| `src/components/inspection/StepWizard.tsx` | Delivery inspection wizard |
| `src/components/inspection/FunctionalCheckWizard.tsx` | Functional check wizard (579 lines) |
| `src/components/register/DeviceForm.tsx` | Device registration form |
| `src/components/register/DeviceDetail.tsx` | Device detail + actions |
| `src/components/register/DeviceList.tsx` | Device list |
| `src/components/profile/ProfileSheet.tsx` | User profile editor |
| `src/lib/treatmentPdf.ts` | Treatment PDF generation |
| `src/lib/pdfGenerators.ts` | Client card PDF + email sharing |
| `src/types/client.ts` | Client/Treatment/Consent types + constants |
| `src/types/device.ts` | Device types |
| `src/types/inspection.ts` | Inspection types + constants |
| `src/hooks/useAuth.tsx` | Auth context provider |
| `src/hooks/useClientRegister.ts` | Client CRUD operations |
| `src/hooks/useDeviceRegister.ts` | Device CRUD operations |
| `src/hooks/useInspection.ts` | Inspection state management |
| `src/i18n/translations.ts` | All UI translations (SV/EN/AR) |
| `src/index.css` | Design tokens + iOS-style CSS |

---

*End of document*
