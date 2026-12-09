# 🌐 ReliefGrid

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.1-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet&logoColor=white)](https://leafletjs.com/)

> **Disaster Relief & Humanitarian Resource Coordination Platform**  
> **Version:** `I.0` | **Updated:** `IX · XII · MMXXVI` · `II:XXVII PM IST`

---

## I. Project Description

**ReliefGrid** is a full-stack disaster relief coordination platform built to solve fragmented emergency response during floods, earthquakes, cyclones, and humanitarian crises. It brings **Citizens**, **Donors**, verified **NGOs**, field **Volunteers**, and **Administrators** into one unified system with real-time geospatial mapping, automated supply–demand matching, verified dispatch tracking, and offline-resilient field support.

**Who uses ReliefGrid:**
- **Citizen:** Reports urgent needs with GPS coordinates, headcount, and urgency, and tracks aid status.
- **Donor:** Pledges relief items (water, food, medical kits, shelter) with EXIF-scrubbed photos, batch/expiry metadata, and cold-chain flags.
- **NGO:** Gets verified (Registration & DARPAN ID), publishes resource requirements, allocates donations, dispatches volunteers, and reconciles deliveries.
- **Volunteer:** Accepts delivery tasks, sends safety check-ins, reports road hazards, and submits delivery proof (photo, signature, receipt, or proxy handover).
- **Admin:** Verifies NGOs and volunteers, publishes emergency alert broadcasts, resolves complaints, and monitors audit trails.

---

## II. Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React `19.2`, TypeScript, Vite `8.1`, Tailwind CSS `4.3`, React Router `7.18`, Leaflet `1.9.4` |
| **Backend** | Node.js `24+`, Express `5.1`, TypeScript `5.9`, TSX, Nodemailer `10.3` (Brevo SMTP) |
| **Database** | MongoDB / MongoDB Atlas, Mongoose `9.11` with GeoJSON `2dsphere` indexes |
| **Real-Time & Offline** | Server-Sent Events (`/api/events`), Service Worker (`sw.js`), IndexedDB offline sync queue |
| **Security & Media** | JWT (`HMAC-SHA256`), `scrypt` password hashing, rate limiting, EXIF GPS stripping, magic-byte validation |
| **Testing & Linting** | Vitest `5.0`, Node.js Test Runner (`tsx --test` + `mongodb-memory-server`), Oxlint |

---

## III. System Workflow

```mermaid
flowchart LR
    C["I. Citizen\nSubmits SOS Report"] --> Cl["II. Incident Clustering\nAuto-groups within 2.0 km"]
    D["III. Donor\nPledges Supplies + Photos"] --> M["IV. Matching Engine\nCategory, Expiry & Distance"]
    Cl --> N["V. Verified NGO\nAllocates & Dispatches"]
    M --> N
    N --> V["VI. Volunteer\nSafety Check-in & Delivery"]
    V --> R["VII. Reconciliation & Admin\nProof, Audit & Alerts"]
```

1. **Citizen SOS Intake:** A citizen submits a geotagged distress report; nearby reports within `2.0 km` automatically cluster into a shared regional incident.
2. **Donor Pledge & Verification:** A donor pledges supplies with up to 3 compressed, EXIF-scrubbed photos; expired or near-expiry items (`< 48h`) are automatically quarantined.
3. **Automated Matching:** The matching engine pairs donor pledges with NGO requirements using resource compatibility, urgency, and road-adjusted proximity (`10 km` gate, `1.32x` road multiplier).
4. **NGO Allocation & Dispatch:** A verified NGO allocates matched supplies and assigns a nearby verified volunteer whose vehicle fits the cargo.
5. **Field Execution & Offline Sync:** The volunteer accepts the task, sends periodic safety check-ins, reports any road hazards, and works offline via IndexedDB if connectivity drops.
6. **Delivery Reconciliation & Oversight:** The volunteer uploads delivery proof (or proxy handover details), the NGO confirms delivered vs. damaged quantities, and the Admin oversees verification, alerts, and audit logs.

---

## IV. Quick Start

```bash
# 1. Configure backend/.env (set MONGODB_URI and 32+ char JWT_SECRET)
cp backend/.env.example backend/.env

# 2. Install dependencies
npm install
npm --prefix backend install
npm --prefix frontend install

# 3. Seed demo data (optional, from backend/)
npx tsx scripts/seed-demo-data.ts

# 4. Start Frontend (http://localhost:5173) & Backend (http://localhost:5000)
node start.js
```

**Demo Login (`seed-demo-data.ts`, Password: `DemoRelief@2026!`):**  
`admin.demo@reliefgrid.org` · `citizen.rahul@reliefgrid.org` · `donor.tata@reliefgrid.org` · `ngo.sewa@reliefgrid.org` · `vol.arjun@reliefgrid.org`
