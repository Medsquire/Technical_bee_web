# BEE Management Technician Portal

A modern, responsive, enterprise property-management application built with React and Vite for field technicians who receive work assignments from the BEE Agency Management Portal.

---

## 1. Project Overview & Architecture

The **BEE Management Technician Portal** is a dedicated application for property-service technicians. It operates as an independent frontend application connecting with the shared BEE / Zivion backend services.

### Key Architectural Tenets:
- **Separation of Concerns:** Separate from the Agency Portal while synchronizing with shared backend records (complaints, work orders, gate passes, technician availability, and audit logs).
- **Agency-Directed Workflows:** Technicians receive assignments automatically from the agency. Technicians **cannot** independently accept, reject, reassign, or cancel assignments. When impediments arise, technicians message their supervisor.
- **Official Gate Pass Integration:** Every job displays gate pass status (`Pass Available`, `Pass Not Available`, `Pass Expired`, `Pass Revoked`). Technicians can view official digital passes and download PDF documents prior to visiting properties.
- **Full Complaint Preservation:** The original resident complaint description and submitted symptoms are preserved in their entirety. Technician findings and diagnostic notes are recorded separately.

### Application Data
Sample application data is centralized in [`src/data/applicationData.json`](./src/data/applicationData.json). Each topic has a `topic`, `header`, and `entries` field for work orders, gate passes, notifications, and supervisor message threads.

---

## 2. Design System — White & Blue Enterprise Theme

The application adheres strictly to the white-and-blue property management design specification:

| Role | Color | Hex Code | Purpose |
| :--- | :--- | :--- | :--- |
| **Primary Blue** | Primary Accent | `#2563EB` | Active nav, primary actions, highlights |
| **Secondary Blue** | Hover / Support | `#3B82F6` | Secondary buttons, focus rings |
| **Main Background** | Base Canvas | `#F5F9FF` | Soft, clean background |
| **White Cards** | Content Surfaces | `#FFFFFF` | Main cards, tables, modals |
| **Light Blue Surfaces** | Highlight Panels | `#EFF6FF` | Read-only callouts, active rows |
| **Primary Text** | Headings & Data | `#0F172A` | Crisp readability |
| **Secondary Text** | Meta & Labels | `#64748B` | Subtitles, field labels |
| **Borders** | Dividers & Cards | `#DBEAFE` | Subtle structural division |
| **Success** | Verified & Completed | `#16A34A` | Completed work, valid passes |
| **Warning** | In Progress / SLA | `#D97706` | Approaching deadlines, expired passes |
| **Error** | Blockers & Urgent | `#DC2626` | Urgent priority, revoked passes, rework |

---

## 3. Implemented Screens & Feature Guide

The portal provides 14 screens and workflows:

1. **Technician Login (`/login`)**:
   - Technician email or phone authentication; administrator accounts are not accepted.
   - Show/hide password toggle, remember-me support, password reset guidance.
   - Validation and network error resilience.
   - Local mock accounts (password `password123`): `water.worker@bee.community`, `power.worker@bee.community`, `plumber@bee.community`, and `electrician@bee.community`. The plumber account also accepts phone `+1-555-0142`.
   - Each signed-in technician can view and update only work assigned to their trade.

2. **Dashboard (`/`)**:
   - Live summary stat cards: Assigned Works, Pending Start, In Progress, Completed/Verified, Overdue/Critical SLA.
   - Urgent & high-priority assignment tracker.
   - Active work pipeline and today's schedule.
   - Gate pass status alerts and Works awaiting verification.

3. **My Works (`/Works`)**:
   - Assigned work for the signed-in technician's trade with automatic synchronization.
   - Search by Job ID, complaint title, or property name.
   - Filters: status (`ASSIGNED`, `IN_PROGRESS`, `ON_HOLD`, `COMPLETED`, `VERIFIED`, `REWORK_REQUIRED`) and priority (`URGENT`, `HIGH`, `MEDIUM`, `LOW`).
   - Sorting: newest assigned, oldest assigned, nearest deadline.
   - Dual view modes: Responsive Card Grid and Compact High-Density Table.
   - Gate pass status badge on every job card.

4. **Job Details (`/Works/:id`)**:
   - **Section A — Job Overview:** Job ID, complaint ID, full unedited resident complaint description, category, priority, status, SLA deadline, supervisor details.
   - **Section B — Gate Pass & Property Access:** Placed right after Job Overview. Shows pass number, validity dates, authorized gate, access instructions, and "View Pass" & "Download PDF" actions.
   - **Section C — Resident Information:** Authorized name, phone with direct Call button, email with Mail button, resident access notes.
   - **Section D — Property & Exact Location:** Community name, tower, floor, flat/unit number, exact location inside unit (e.g., master bathroom), property site manager contact.
   - **Section E — Complaint Symptoms & Impact:** Resident-reported symptoms, problem start time, severity, impact, suspected cause, access restrictions.
   - **Section F — Complaint Photos & Attachments:** Resident upload gallery with full-size lightbox viewer and download links.
   - **Section G — Technician Inspection & Diagnosis:** Preliminary diagnosis, inspection observations, tools required.
   - **Section H — Work Timeline:** Chronological log of report, assignment, gate pass issuance, inspection, hold requests, and supervisor updates.
   - **Section I — Job Actions:** Contextual actions based strictly on current status (`Start Work`, `Add Update`, `Put On Hold`, `Message Supervisor`, `Complete Job`, `View Verification`).

5. **Start Work & Inspection (`/Works/:id/start-work`)**:
   - System start timestamp recording.
   - Technician preliminary diagnosis.
   - Initial observations and physical inspection notes.
   - Tools / specialist materials required.
   - Before-work photographic evidence uploader.

6. **Work Progress Updates (`/Works/:id/work-updates`)**:
   - Work stage selection (Teardown, Disassembly, Part Replacement, Testing, Cleaning, Final Verification).
   - Work performed and progress description.
   - Materials and consumables used tracking with optional authorized costs.
   - Stage progress photo uploads.
   - Historical updates log for the job.

7. **Put On Hold / Report Blocker (`/Works/:id/hold`)**:
   - Reason categories (Parts unavailable, Access unavailable, Safety concern, Additional inspection needed, External dependency, Waiting for supervisor, Other).
   - Detailed explanation and next expected resolution action.
   - Photographic evidence of obstacle.
   - Alerts supervisor without canceling the assignment.

8. **Message Supervisor (`/Works/:id/message-supervisor`)**:
   - Mandatory communication channel when blocked or requiring assistance.
   - Reason selector (Outside expertise, Specialist required, Tools/parts unavailable, Safety concern, Schedule conflict, Guidance needed, Other).
   - Message transmission with optional supporting photo and next available date.
   - Full conversation threading with supervisor replies and technician follow-up.
   - Policy enforcement: assignment remains active until authorized supervisor change.

9. **Complete Job (`/Works/:id/complete`)**:
   - Work completed summary and final confirmed cause.
   - Detailed repair operations executed.
   - Consumed parts list with itemized quantities.
   - Mandatory after-work photographic proof uploader.
   - Pre-submission validation and confirmation dialog.
   - Transitions job to `Awaiting Verification`.

10. **Verification Status (`/Works/:id/verification`)**:
    - Current verification state (`Awaiting Verification`, `Under Review`, `Verified`, `Rework Required`).
    - Verifier comments and quality inspection outcome.
    - If rework is required: allows technician to review inspector notes and open form to address corrections.

11. **Notifications (`/notifications`)**:
    - Categorized alerts: Job Assignments, Gate Passes, Supervisor Messages, Verifications, Deadlines.
    - Unread count badge and mark as read / mark all as read.
    - Deep linking directly to the referenced job or message thread.

12. **My Profile (`/profile`)**:
    - Technician profile information, employee ID, and active status.
    - Editable permitted contact fields (Name, Phone, Email).
    - Read-only restricted fields (Agency name, certified technical skills, assigned properties).
    - Change Password modal.
    - Sign out with confirmation dialog.

13. **Job History (`/history`)**:
    - Searchable and filterable archive of completed and verified service Works.
    - Filters by property and final status.
    - Detailed drill-down into completion reports and timelines.

14. **Session Handling & Layout Navigation**:
    - Responsive collapsible sidebar with active indicators.
    - Header with live backend sync indicator and breadcrumb navigation.
    - Mobile bottom navigation bar for on-the-go technicians.
    - Token-based route protection and automatic session expiration handling.

---

## 4. Setup and Installation

### Prerequisites
- Node.js `v18+` or `v20+`
- npm `v9+` or `v10+`

### Installation Steps

1. Navigate to the project directory:
   ```bash
   cd bee-management-technician-portal
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Default `.env` settings:
   ```ini
   VITE_API_URL=http://localhost:3000
   VITE_APP_NAME="BEE Management Technician Portal"
   VITE_ENABLE_MOCK_FALLBACK=true
   ```

4. Run the Development Server:
   ```bash
   npm run dev
   ```
   The application will be accessible at: `http://localhost:5174` (or your assigned Vite port).

5. Build for Production:
   ```bash
   npm run build
   ```

6. Preview Production Build:
   ```bash
   npm run preview
   ```

---

## 5. Backend Integration & Synchronization

The portal includes a centralized service layer (`src/services/apiClient.js`):
- Connects to the BEE / Zivion backend at `${VITE_API_URL}/api/v1`.
- Automatically attaches Bearer tokens to protected requests.
- Handles HTTP 401 unauthorized and session expirations.
- Detects backend connectivity health automatically.
- **Graceful Mock Fallback:** When the backend server is offline or during offline field work, the application operates in development synchronization mode with local persistence, preserving timeline additions, work updates, hold requests, and completions across page reloads.

---

## 6. Default Demo Credentials

For testing and demonstration:
- **Phone Number:** `+1-555-0142`
- **Password:** `password123`
- **Role:** `TECHNICIAN` (Raju Kumar, EMP-101)
