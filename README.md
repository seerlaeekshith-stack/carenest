# CareNest — Child Health & Allergy Tracker

**CareNest** is a complete, production-ready SaaS web application tailored for daycare centres, preschools, and child care institutes. It enables daycare staff and parents to safely manage child health records, severe allergies, scheduled daily medications, and check-in wellness logs.

---

## 🚀 Key Features

*   **Role-Based Dashboards (RBAC):**
    *   **Admin:** School-wide health statistics overview, Recharts analytics, registration of new child profiles, and profile deletion permissions.
    *   **Staff / Teacher:** Classroom directories, logging check-in daily checklists (fever status, cough, mood, appetite, sleep, bathroom diary), and tracking/marking scheduled medications as Given or Missed.
    *   **Parent:** Viewing linked child logs, editing emergency contacts, and exporting PDF health summaries.
*   **Allergy Safety System:** Severe allergies are labeled in red alert banners across classroom dashboards and profiles, and generate automatic warning notifications.
*   **Medication intake schedule Tracker:** Schedule prescriptions with exact dosages, times, and start/end dates. Tracks history log of who administered what dose and when.
*   **Emergency Safety System:** One-click Red Emergency Alert broadcast dispatches warning popups to all staff and displays immediate rescue guidelines (CPR first-aid, parent quick-dials, pediatrician calls).
*   **CareNest AI Assistant Chatbot:** Smart NLP chatbot drawer that answers daycare safety FAQs, allergy protocols, and parses real child profile medical details to answer child-specific health questions.
*   **Health Summary Exports:** Instantly compile and download child-specific clinical reports and daycare-wide master allergy warning sheets as PDFs.
*   **Calming Pastel Design System:** Beautiful pastel palettes and subtle glassmorphic styling, featuring full responsive mobile menus and a toggleable Dark Mode.

---

## 🛠️ Hybrid Database Fallback

To ensure a **zero-crash, out-of-the-box demonstration**, CareNest features a hybrid database design:
*   If a MongoDB Atlas URI is set in `backend/.env`, it connects using Mongoose schemas.
*   If MongoDB is missing or unreachable, the server automatically boots in **Memory-Persistent Mode** (fully pre-seeded and 100% operational in RAM), preserving all CRUD edits and logs for the process lifetime.

---

## 📂 Project Structure

```text
CareNest/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── controllers/     # API controllers (Auth, Child, Health, AI, Notif)
│   │   ├── middleware/      # JWT guards & RBAC authorization rules
│   │   ├── models/          # Mongoose Schemas (User, Child, HealthRemark, Notif)
│   │   ├── routes/          # Express API route mapping
│   │   └── utils/           # Persistent Mock DB fallback
│   ├── .env                 # Port & MongoDB settings
│   ├── index.js             # Main server script
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # Common components (AIChatbot)
    │   ├── context/         # AuthContext, ThemeContext
    │   ├── layouts/         # DashboardLayout
    │   ├── pages/           # LandingPage, Login, Register, Dashboards, ChildProfile
    │   ├── App.jsx          # Route mapping
    │   └── index.css        # Tailwind directives & CSS glassmorphism styles
    ├── tailwind.config.js   # Custom pastel tokens
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisite
*   [Node.js](https://nodejs.org/) installed (v18+ recommended)

---

### Step 1: Start the Backend Server

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create or configure the `.env` file (pre-configured to run on port `5001`):
    ```env
    PORT=5001
    JWT_SECRET=carenest-super-secret-key-123
    MONGODB_URI=your_mongodb_atlas_connection_string_here
    ```
4.  *(Optional)* Seed the MongoDB database if you provided a connection string:
    ```bash
    npm run seed
    ```
5.  Start the API server:
    ```bash
    npm start
    ```

---

### Step 2: Start the Frontend React Client

1.  Navigate to the frontend directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Compile assets and start the Vite hot-reloading dev server:
    ```bash
    npm run dev
    ```
4.  Open your browser to the local URL (usually `http://localhost:5173`).

---

## 🔑 Quick Login Credentials (Pre-Seeded)

Use these credentials to instantly log into the portal and test the role-based features:

| Role | Username / Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@carenest.com` | `admin123` | Dr. Sarah Jenkins (Full edit & create controls) |
| **Staff / Teacher** | `teacher@carenest.com` | `teacher123` | Emily Thompson (Logs wellness checks & medicines) |
| **Parent** | `parent@carenest.com` | `parent123` | Marcus Vance (Views Leo Vance's file & edits parent contact info) |
