# Campus Service Queue and Appointment Planner

ITT588 Front End Technologies | Group 9
Faculty of Computer and Mathematical Sciences, Universiti Teknologi MARA
Semester 4 | Bachelor Degree Netcentric Computing
Submission deadline: 18 December 2026 (via uFuture)

 Simulation notice: This is a local classroom simulation. No real campus booking, staff account, backend or live queue exists. The fixed simulation date is 7 December 2026. All services, offices and users are fictional.

---

## 1. Project Overview

A responsive front-end web application that lets fictional students:

- discover campus services (Academic, IT Support, Student Services),
- book an available 20-minute appointment slot,
- reschedule or cancel a booking,
- check in and join a simulated first-in first-out office queue, and
- print a summary of their appointment history.

Slot availability, appointment status, queue order and printable records stay consistent after every action because all views read from the same stored records.

## 2. Team and Contributions

| Member | Student ID | Contribution |
|---|---|---|
| Adriana Marsya binti Mohd Fekri | 2026112305 | Home and Service Directory |
| Amni Amalina binti Mohd Zamzihar | 2026132017 | Service and Slot Details, data |
| Ali Hamzah bin Abu Sufian | 2026130221 | My Appointments, check in |
| Wan Muhammad Zafri bin W.Rahim | 2026112071 | Queue and Summary, About |

A detailed contribution log (member, date, task, files/commit, peer review) is inside Testing and Evidence pdf.

## 3. Technology Stack and Versions

| Item | Detail |
|---|---|
| Markup / styling / logic | HTML5, CSS3, modern JavaScript (no build step) |
| UI toolkit | Bootstrap 5.3.9 (MIT licence), bundled locally in `vendor/bootstrap/` |
| Data | Read-only JSON/JS seed data (`js/data.js`) |
| Persistence | Browser `localStorage` (appointments, office sequences, selected demo user, theme) |
| Server | Any static local server |

No npm dependencies, `node_modules` or lockfile are required because Bootstrap is included in the `vendor` folder.

## 4. Runtime Requirements and How to Run

### Requirements

- A modern browser
- One of: Python 3, or Node.js (for `npx`), or the VS Code Live Server extension
- `localStorage` must be enabled (not blocked by browser settings or private mode)

### Install

No installation or build step is needed. Extract the ZIP file:

```
ITT588_Group09_CampusServiceQueueAndAppointmentPlanner.zip
```

### Start

**Option A: Direct File**

Open the folder, double-click `index.html`.

**Option B: VS Code**

Open the folder, right-click `index.html`, and choose Open with Live Server.


### Build / production

There is no build step. The extracted folder is the runnable application.

## 5. Reset Steps

Use either method to return to the baseline state (no appointments, next sequence numbers 1, DEMO01 selected, light theme):

1. In the app: go to Home and click Reset Demo, then confirm. This clears only this app's stored state.
2. In the browser: clear site data for the local server origin in developer tools, then reload.

If stored data is malformed, the app offers a reset choice and never silently replaces saved work. If `localStorage` is unavailable, the session stays usable, but changes will not survive a reload.

## 6. Pages and Navigation

| Page | File | Purpose |
|---|---|---|
| Home | `index.html` | Purpose, simulation notice, demo-user selector, appointment counts, Explore Services, Reset Demo |
| Service Directory | `service_directory.html` | Six services, search, combined filters, sorting, available-slot and result counts |
| Service and Slot Details | `service_details.html` | Office, description, preparation checklist, four slots, booking with confirmation |
| My Appointments | `my_appointments.html` | Selected user's records; reschedule, cancel and check-in controls |
| Queue and Summary | `queue_summary.html` | Office queue, positions, Serve Next, printable user summary |
| About and Help | `about.html` | Members, credits, rules and simulation instructions |

Every page includes a skip link, active navigation state and a Change Theme control.

## 7. Features (F01 to F10)

| ID | Feature summary |
|---|---|
| F01 | Six fictional services across three categories, North/South offices, four 20-minute slots each (09:00, 09:20, 09:40, 10:00), capacity 1 per slot, one seeded full slot |
| F02 | Case-insensitive search on title and description; category, office and availability filters combined with AND; sort by title A-Z or free slots descending; result count; Clear Filters |
| F03 | Service and slots opened by stable ID; unknown IDs show a recovery option; selected demo user is always visible |
| F04 | Booking rechecks availability, rejects duplicate non-Cancelled bookings per service and prevents double-click duplicates |
| F05 | Overlap prevention across offices and services (adjacent times allowed); reschedule only Booked records to another slot of the same service; failed reschedules leave the original unchanged |
| F06 | One-time check-in with office ticket (N-001 / S-001); cancel Booked or Checked In after confirmation; Serve Next completes the first Checked In record of the selected office |
| F07 | Persistence of appointments, office sequences, selected user and theme; validation of stored data; recovery from malformed or blocked storage; confirmed Reset Demo |
| F08 | Per-office queues in check-in order; Active/Completed/Cancelled counts; printable history |
| F09 | Light and high-contrast themes, semantic controls, labelled selectors, keyboard operation, visible focus, status shown by text and icons |
| F10 | About page lists members, contributions, credits and versions; Help explains all simulation rules |

## 8. Business Rules Summary

**Status transitions**

| From | Action | Result |
|---|---|---|
| Booked | Check in | Checked In, ticket assigned |
| Booked | Cancel (confirmed) | Cancelled, place released |
| Booked | Reschedule | Same appointment ID, new slot occupied, old slot released |
| Checked In | Cancel | Cancelled, place released, ticket not reused |
| Checked In | Serve Next (when first) | Completed, slot stays occupied |
| Completed / Cancelled | Any action | Rejected, nothing changes |

**Availability and conflicts**

- Remaining places = `1 - otherReserved - non-Cancelled appointments in the slot` (Completed records still occupy the slot).
- One non-Cancelled appointment per user per service.
- Overlap is rejected when `newStart < existingEnd AND existingStart < newEnd` on the same date (the record being rescheduled is excluded).

**Queue**

- One increasing sequence per office; tickets use prefix `N` (North) or `S` (South), padded to at least three digits.
- Position = 1 + number of Checked In records ahead in the same office.
- Cancelled or completed ticket numbers are never reused.
- Serve Next on an empty queue changes nothing.
- Check-in and Serve Next are manual and independent of the real clock; no waiting times are estimated.

## 9. Demo Users

Three selectable demo users: DEMO01, DEMO02, DEMO03. Switching users is not authentication. It only changes which user's appointments and summary are shown. Queues include all three users. Serve Next is a labelled shared simulation control.

## 10. Data and Storage

- Services and slots are loaded from bundled seed data (`js/data.js`) with stable IDs (for example `S001`, `T001`).
- Appointments are joined to slots, and slots to services. Availability, queue positions and counts are derived rather than stored.
- Storage is browser-specific: it does not sync across devices or users, and clearing browser data removes it.

## 11. Accessibility and Golden Rules

- Semantic landmarks, logical headings, real buttons and explicit form labels
- Skip link and visible keyboard focus; dialogs close with Escape and return focus
- Status and availability shown with text and icons, not colour alone
- Layouts checked at 360, 768 and 1366 CSS pixels and 200% zoom; reflow at 320 pixels
- `aria-live` regions announce action results
- Print stylesheet hides controls and repeats the simulation notice

Mapping of the eight Golden Rules to screenshots is provided in the Canva evidence appendix.

## 12. Testing

Acceptance tests T01 to T10 are recorded in the test checklist (test ID, requirement, steps, expected result, actual result, pass/fail, tester, screenshot).

| Test | Requirement | Focus |
|---|---|---|
| T01 | F01 | Reset Demo baseline (6 services, 24 slots, 1 full slot, sequences at 1) |
| T02 | F02 | Search, combined filters, sort orders, Clear Filters |
| T03 | F03 | Service detail pages, unknown ID recovery, user identity |
| T04 | F04 | Booking, double-click, duplicate and full-slot rejection |
| T05 | F05 | Overlap checks, adjacency, invalid reschedule |
| T06 | F06 | Full worked example (N-001 then N-002, cancel, Serve Next) |
| T07 | F07 | Persistence and corrupted/blocked storage recovery |
| T08 | F09 | Keyboard-only journey |
| T09 | F09 | Responsive layouts, zoom, themes, contrast |
| T10 | F08, F10 | Print summary, empty reports, clean-package startup |

### Known limitations

- Data is stored only in the current browser.
- Simulation only; no real accounts, payments or multi-user capacity.

## 13. Project Structure

```
.
├── js/
│   ├── data.js
│   ├── booking.js
│   ├── theme.js
│   ├── index.js
│   ├── service_directory.js
│   ├── service_details.js
│   ├── my_appointments.js
│   ├── queue_summary.js
│   ├── about.js
│   └── theme.js
├── index.html
├── service_directory.html
├── service_details.html
├── my_appointments.html
├── queue_summary.html
├── about.html
├── css/
│   └── style.css
├── vendor/
│   └── bootstrap/
│       ├── bootstrap.bundle.min.js
│       └── bootstrap.min.css
└── README.md
```

## 14. Credits

- Bootstrap 5.3.9 (MIT licence), included in the `vendor` folder.
- All services, offices and users are fictional.