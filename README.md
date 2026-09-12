<div align="center">

# 🌿 ResuMint — Frontend

**A modern React frontend for the AI-powered resume builder platform, featuring real-time resume editing, ATS analysis, interview preparation, and a sleek dark-mode dashboard.**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Axios](https://img.shields.io/badge/Axios-HTTP-5A29E4?style=flat-square&logo=axios&logoColor=white)](https://axios-http.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](#license)

[Quick Start](#-quick-start) · [Features](#-features) · [Pages](#-pages) · [Project Structure](#-project-structure)

</div>

---

## 📖 Overview

ResuMint Frontend is the client-side application for **ResuMint**, an AI-powered resume builder. It connects to the [ResuMint Backend](https://github.com/omshewalegit/ResuMint-Backend) via Axios with JWT authentication, providing users with an intuitive interface to generate, edit, analyze, and manage their resumes.

---

## ✨ Features

### 🔐 Authentication
- **Login / Signup** pages with form validation and error handling
- **JWT token management** — stored in `localStorage`, auto-attached via Axios interceptors
- **Protected routes** — unauthenticated users are redirected to the login page
- **Auto-logout** — 401 responses trigger token cleanup and redirect

### 📄 Resume Builder
- **Multi-step wizard** — guided resume creation with a stepper UI
- **AI-powered generation** — describe yourself in plain text, AI creates a structured resume
- **Job-targeted generation** — tailor your resume to a specific job description
- **Section improvement** — AI rewrites individual resume sections professionally
- **Multiple templates** — choose from different resume layout styles
- **Live preview** — see your resume update in real-time as you edit
- **PDF download** — export your finished resume as a PDF

### 📊 ATS Analysis
- **Semantic ATS scoring** — AI compares your resume against a job description
- **Skill matching** — see which skills you have and which ones you're missing
- **Actionable suggestions** — get specific recommendations to improve your score
- **Score persistence** — best ATS scores are saved and displayed on your dashboard

### 🎤 Interview Preparation
- **AI-generated questions** — technical, project-based, and behavioral questions
- **Job-specific prep** — questions tailored to the resume + job description combo
- **Dashboard access** — view previously saved questions directly from your dashboard
- **Categorized display** — questions organized by type with clean UI

### 📈 Dashboard
- **Stats overview** — total resumes, best ATS score, recent activity at a glance
- **Resume cards** — sleek grid layout with ATS badges, version counts, and dates
- **Quick actions** — open, delete, or view interview prep for any resume
- **Skeleton loaders** — smooth loading states for a polished experience

---

## 📄 Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing Page | `/` | Hero section with feature showcase |
| Login | `/login` | Email/password authentication |
| Signup | `/signup` | New user registration |
| Dashboard | `/dashboard` | Resume management hub with stats |
| Builder | `/builder` | Multi-step resume creation & editing |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── InputForm/          # Initial description input form
│   ├── Navbar/             # Navigation bar with auth state
│   ├── ProtectedRoute/     # Auth guard for private routes
│   └── ResumeForm/         # Resume editing form fields
├── context/
│   └── AuthContext.jsx     # Global authentication state (React Context)
├── pages/
│   ├── LandingPage.jsx     # Public landing page
│   ├── LoginPage.jsx       # Login form
│   ├── SignupPage.jsx      # Registration form
│   ├── DashboardPage.jsx   # Resume dashboard with stats
│   └── BuilderPage.jsx     # Resume builder (core feature)
├── services/
│   └── api.js              # Axios instance + all API calls
├── styles/
│   └── global.css          # Global styles and CSS variables
└── App.jsx                 # Router configuration
```

---

## 🔗 Frontend ↔ Backend Connection

The frontend communicates with the Spring Boot backend through a centralized Axios instance in `api.js`:

```javascript
// Base URL — points to the Spring Boot server
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

// Axios interceptor — auto-attaches JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- [ResuMint Backend](https://github.com/omshewalegit/ResuMint-Backend) running on `localhost:8080`

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/omshewalegit/ResuMint-Frontend.git
   cd ResuMint-Frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment** (optional — defaults to `localhost:8080`)
   ```bash
   echo "VITE_API_URL=http://localhost:8080" > .env
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app opens at `http://localhost:5173`

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build Tool | Vite 5.x |
| HTTP Client | Axios (with interceptors) |
| Routing | React Router v6 |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Styling | Vanilla CSS with CSS Variables |

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <b>Built with ⚛️ React and ⚡ Vite</b>
</div>
