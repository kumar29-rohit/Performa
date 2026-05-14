# Performa — Enterprise Performance Management Platform

Performa is a modern, full-stack HR and Performance Management platform designed to streamline employee tracking, skill gap analysis, performance reviews, and succession planning. Built with a robust React frontend and an Express/Prisma backend, the system employs predictive AI-style analytics to identify attrition risks and recommend promotions.

---

## 🌟 Key Features

### 1. Role-Based Access Control (RBAC)
- **Super Admins**: Full system control, activity log auditing, and mass role assignment.
- **Managers**: Dashboard analytics, direct report management, performance evaluations, and team gap analysis.
- **Employees**: Self-evaluations, goal tracking, skill development, and training enrollment.

### 2. Core Modules
- **Performance Reviews**: Multi-stage review pipeline (Draft → Self Review → Manager Review → Acknowledged) with a visual timeline tracker.
- **Skills & Competency**: Dynamic skill matrices bridging the gap between current employee capabilities and required domain proficiencies.
- **Training & Development**: Learning paths and certification tracking directly linked to skill improvements.
- **Goal Tracking**: SMART goal creation with progress sliders, deadlines, and manager approval gates.

### 3. Advanced Analytics & AI
- **Org Dashboard**: High-level visual KPIs built with Recharts, tracking headcount, attrition, and review completion rates.
- **AI Performance Summaries**: An intelligent engine that aggregates historical reviews, completed goals, and skill gaps to auto-generate professional feedback.
- **Promotion Readiness Engine**: A multi-axis radar chart scoring employees on Performance, Goals, Leadership, and Training to automate succession planning.
- **Attrition Risk Predictor**: Early-warning system scanning for dropping ratings, overdue goals, and training apathy to flag flight-risks.

### 4. Interactive UX
- **Notifications**: Auto-scanning reminder engine for overdue goals and pending reviews.
- **Dark Mode**: Premium, deep-indigo dark mode configuration built on Material UI.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: React 18 (via Vite)
- **Routing**: React Router v6
- **Styling & UI**: Material UI (MUI v5) + Emotion
- **Data Visualization**: Recharts
- **State Management**: React Context API + Custom Hooks

### Backend
- **Runtime**: Node.js + Express
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Security**: JWT Authentication, bcrypt password hashing, robust RBAC middleware

---

## 📂 Folder Structure

```text
Performa/
├── backend/
│   ├── prisma/             # Schema definitions and database client
│   ├── src/
│   │   ├── controllers/    # Request handlers (auth, users, reviews, etc.)
│   │   ├── middlewares/    # JWT Auth, Role validation, Error handling
│   │   ├── routes/         # Express router configurations
│   │   ├── services/       # Core business logic and database queries
│   │   └── utils/          # Helpers, API Response formatting
│   └── index.js            # Entry point
└── frontend/
    ├── public/
    └── src/
        ├── components/     # Reusable UI (Forms, Tables, Modals, EmptyStates)
        ├── context/        # ThemeContext, AuthContext
        ├── layouts/        # MainLayout (Sidebar, TopNav)
        ├── pages/          # Domain-specific views (Analytics, Goals, Skills)
        ├── services/       # Axios API client wrappers
        ├── theme/          # Material UI custom dark/light definitions
        └── App.jsx         # Root component
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running locally
- Git

### 1. Database Setup
1. Create a local PostgreSQL database named `performai`.
2. Navigate to `backend/.env` and configure your connection string:
   `DATABASE_URL="postgresql://user:password@localhost:5432/performai?schema=public"`

### 2. Backend Initialization
```bash
cd backend
npm install
npx prisma db push       # Syncs schema to the database
npm run dev              # Starts Express on http://localhost:3000
```

### 3. Frontend Initialization
```bash
cd frontend
npm install
npm run dev              # Starts Vite on http://localhost:5173
```

---

## 📸 Screenshots
*(Insert project screenshots here)*
- `[Login Page]`
- `[Manager Dashboard]`
- `[Promotion Readiness Radar Chart]`
- `[Attrition Risk Table]`
- `[Performance Review Timeline]`

---

## 🔮 Future Improvements
1. **OAuth2 Integration**: Support for Google/Microsoft Single Sign-On.
2. **WebSocket Notifications**: Upgrade the polling notification engine to true real-time WebSockets.
3. **Cloud Object Storage**: Integrate AWS S3 or Cloudinary for actual avatar and document upload handling.
4. **Dockerization**: Create `docker-compose.yml` for seamless 1-click deployments of the DB, Backend, and Frontend.
