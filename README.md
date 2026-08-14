# QuizPulse — Quiz Management & Online Assessment Platform

A full-stack online examination and assessment platform built with **Node.js, Express, MongoDB, React, and Tailwind CSS**. Features secure timer-enforced attempts, server-side scoring, instant feedback with detailed answer reviews, student performance history, interactive leaderboards, and a comprehensive administrator dashboard.

---

## Key Features

### Role-Based Access Control (Admin & Student)
- **JWT Authentication**: Secure tokens with server-side role verification middleware.
- **Admin Accounts**: Protected management interface for full CRUD on quizzes, question banks, student activation, and deep analytics.
- **Student Accounts**: Public self-registration, timed assessments, personal history tracking, and leaderboard competition.

### Timed Assessment Engine
- **Live Countdown Timer**: Real-time timer synchronized with server-side expiration timestamps.
- **Auto-Submission**: Automatically submits and grades pending answers when the countdown expires.
- **Progress Persistence**: In-progress choices are backed up locally in real-time, preventing progress loss on accidental reloads.
- **Question Palette**: Interactive navigation grid displaying answered, unanswered, and flagged questions.

### Automated Scoring Engine
- **Server-Side Grading**: Prevents tampering by stripping answer keys from question payloads during active attempts.
- **Configurable Negative Marking**: Optional penalty penalties per incorrect response.
- **Instant Result & Review**: Immediate score breakdown, pass/fail status, accuracy rate, time taken, and question-by-question rationales.

### Analytics & Leaderboard
- **Global & Quiz-Specific Leaderboards**: Ranked hall of fame showing scores, accuracy, and completion times with podium badges.
- **Admin Dashboard**: Visual analytics charts (Recharts) covering average scores per quiz, category distribution, and student pass ratios.

---

## Demo Credentials

The database comes pre-seeded with sample quizzes, questions, and accounts:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@quizplatform.com` | `Admin@123` | Full CRUD on Quizzes & Questions, User Management, Analytics |
| **Student** | `john@example.com` | `Student@123` | Take Quizzes, View Results, View History & Leaderboards |
| **Student** | `sarah@example.com` | `Student@123` | Top-scoring student demo |
| **Student** | `alex@example.com` | `Student@123` | Active student demo |

---

## Project Structure

```
Quiz Management & Online Assessment Platform/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, Login, Get Profile
│   │   │   ├── quizController.js     # Quiz CRUD
│   │   │   ├── questionController.js # Question bank management
│   │   │   ├── attemptController.js  # Timer start, auto-submit & scoring engine
│   │   │   ├── adminController.js    # Analytics aggregation & submissions monitor
│   │   │   ├── leaderboardController.js # Quiz & Global leaderboards
│   │   │   └── userController.js     # Student user management & deactivation
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT verification & role authorization
│   │   │   └── errorMiddleware.js    # Global error handling
│   │   ├── models/
│   │   │   ├── User.js               # User schema with bcrypt
│   │   │   ├── Quiz.js               # Quiz configuration schema
│   │   │   ├── Question.js           # MCQ & True/False schema
│   │   │   └── Attempt.js            # Timed attempt submission schema
│   │   ├── routes/                   # Express REST API routes
│   │   ├── scripts/
│   │   │   └── seed.js               # Database seeder with demo data
│   │   └── server.js                 # Express application entrypoint
│   ├── .env.example                  # Environment configuration template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx       # Global auth state & persistent session
    │   ├── components/
    │   │   ├── Navbar.jsx            # Dynamic navigation bar with role pills
    │   │   ├── Footer.jsx            # Responsive footer
    │   │   └── ProtectedRoute.jsx    # Client-side route guard
    │   ├── pages/
    │   │   ├── Home.jsx              # Landing hero & feature highlights
    │   │   ├── Login.jsx             # Login with 1-click demo autofill
    │   │   ├── Register.jsx          # Student registration
    │   │   ├── QuizList.jsx          # Filterable & searchable quiz catalog
    │   │   ├── QuizDetail.jsx        # Pre-assessment instructions & rules
    │   │   ├── QuizAttempt.jsx       # Live timed quiz room with auto-submit
    │   │   ├── QuizResult.jsx        # Score card with confetti celebration
    │   │   ├── QuizReview.jsx        # Detailed answer sheet with explanations
    │   │   ├── StudentHistory.jsx    # Personal progression charts & timeline
    │   │   ├── LeaderboardPage.jsx   # Global and Quiz Hall of Fame
    │   │   └── admin/
    │   │       ├── AdminDashboard.jsx    # Visual analytics & KPIs
    │   │       ├── QuizManager.jsx       # Full CRUD management for quizzes
    │   │       ├── QuestionManager.jsx   # Question editor & answer keys
    │   │       ├── AttemptsMonitor.jsx   # Student attempt logs & audits
    │   │       └── UserManager.jsx       # Student directory & access controls
    │   ├── services/
    │   │   └── api.js                # Axios instance with JWT interceptor
    │   ├── index.css                 # Glassmorphic Tailwind styling
    │   ├── App.jsx                   # Application routing configuration
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## Getting Started

### 1. Prerequisites
- **Node.js**: v18 or higher (v22 tested)
- **MongoDB**: Local MongoDB instance (running on `mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Seed the database with sample data & admin account
npm run seed

# Start development server
npm run dev
# Server will run on http://localhost:5000
```

### 3. Frontend Setup
```bash
# In a separate terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
# Frontend will run on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` — Register student account
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current profile *(Authenticated)*

### Quizzes & Questions
- `GET /api/quizzes` — Browse published quizzes (search, filter by category/difficulty)
- `GET /api/quizzes/:id` — Get quiz details
- `POST /api/quizzes` — Create quiz *(Admin)*
- `PUT /api/quizzes/:id` — Update quiz configuration *(Admin)*
- `DELETE /api/quizzes/:id` — Delete quiz & related data *(Admin)*
- `GET /api/quizzes/:id/questions` — Get quiz questions with answer keys *(Admin)*
- `POST /api/quizzes/:id/questions` — Add question *(Admin)*
- `PUT /api/questions/:id` — Update question *(Admin)*
- `DELETE /api/questions/:id` — Delete question *(Admin)*

### Attempts & Scoring
- `POST /api/attempts/start` — Start/resume timed attempt (returns sanitized questions) *(Student)*
- `POST /api/attempts/:id/submit` — Submit answers and calculate score *(Student)*
- `GET /api/attempts/:id/result` — Get scored attempt results and full review *(Student/Admin)*
- `GET /api/attempts/history` — Get personal attempt timeline *(Student)*

### Leaderboards & Administration
- `GET /api/leaderboard` — Global student rankings
- `GET /api/leaderboard/:quizId` — Rankings for specific quiz
- `GET /api/admin/analytics` — Platform analytics & chart data *(Admin)*
- `GET /api/admin/attempts` — Filterable audit of all student attempts *(Admin)*
- `GET /api/users` — Student user directory *(Admin)*
- `PATCH /api/users/:id/deactivate` — Toggle student activation *(Admin)*
