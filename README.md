# SkillSwap — Peer Skill Exchange Platform

> A peer-to-peer skill exchange platform for Dayananda Sagar University students.
> No money. No tutors. Just peers helping peers — with real reputation at stake.

---

## What it does

Students list skills they can teach and skills they want to learn. The platform matches them, they schedule 45-minute sessions, and both parties rate each other afterward. A badge and leaderboard system rewards consistent, high-quality teaching.

**Core features:**
- College email registration with OTP verification
- Skill listings (teach + learn) with proficiency levels
- Smart peer matching algorithm (subject + year proximity + rating)
- Full session lifecycle: request → accept/decline → complete → review
- Post-session ratings and public reviews
- Subject-specific badges (Bronze / Silver / Gold)
- Monthly leaderboard by subject
- Teaching streak tracker
- Real-time notification feed

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3 + Flask |
| Database | SQLite (file-based, zero config) |
| Auth | JWT (flask-jwt-extended) + bcrypt |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| State | Redux Toolkit + RTK Query |
| Routing | React Router v6 |

---

## Project Structure

```
skillswap/
├── server/                  # Flask backend
│   ├── app.py               # Entry point, blueprints, CORS
│   ├── database.py          # SQLite init and helpers
│   ├── .env                 # Environment variables
│   ├── requirements.txt     # Python dependencies
│   ├── routes/              # API blueprints
│   │   ├── auth.py          # Register, verify OTP, login, refresh
│   │   ├── users.py         # Profile get/update
│   │   ├── skills.py        # Teach/learn listings + recommendations
│   │   ├── sessions.py      # Full session lifecycle
│   │   ├── reviews.py       # Post-session reviews
│   │   ├── leaderboard.py   # Monthly rankings
│   │   └── notifications.py # Notification feed
│   ├── services/
│   │   ├── email_service.py        # OTP email (logs to console in dev)
│   │   ├── notification_service.py # Create notifications
│   │   ├── badge_service.py        # Award badges after reviews
│   │   └── streak_service.py       # Weekly teaching streak tracking
│   └── prisma/
│       └── seed.py          # Demo data seed script
│
└── client/                  # React frontend
    ├── src/
    │   ├── app/
    │   │   ├── store.js      # Redux store
    │   │   └── baseApi.js    # RTK Query base with JWT headers
    │   ├── features/         # RTK Query API slices per domain
    │   ├── pages/            # Route-level page components
    │   │   ├── Landing.jsx
    │   │   ├── Register.jsx  # + VerifyOTP
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Discovery.jsx
    │   │   ├── TeacherProfile.jsx
    │   │   ├── Sessions.jsx  # MySessions + SessionDetail
    │   │   └── LeaderboardAndProfile.jsx
    │   ├── components/       # Reusable components
    │   │   ├── Navbar.jsx
    │   │   ├── TeacherCard.jsx
    │   │   ├── SessionCard.jsx
    │   │   ├── ReviewModal.jsx
    │   │   └── ui.jsx        # LoadingSpinner, StarRating, BadgeChip, Avatar, etc.
    │   ├── App.jsx           # Router + protected routes
    │   └── main.jsx          # React entry point
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Setup & Run

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm 9+

### 1. Clone / navigate to the project

```bash
cd skillswap
```

### 2. Backend setup

```bash
cd server

# Install Python dependencies
pip install flask flask-cors flask-jwt-extended bcrypt python-dotenv

# The .env is already configured for local dev (OTPs log to console, SQLite DB)
# Review server/.env and update if needed

# Start the server (auto-creates the DB on first run)
python3 app.py
```

Server runs at **http://localhost:5000**

### 3. Seed demo data (optional but recommended)

Open a second terminal:

```bash
cd server
python3 -c "
import os, sys, sqlite3, uuid, bcrypt
from datetime import datetime, timedelta
# (copy the seed block from prisma/seed.py or run it directly)
"
```

Or run the full seed script:
```bash
cd server && python3 prisma/seed.py
```

Demo accounts (password: `password123`):
| Name | Email | Role |
|------|-------|------|
| Priya Sharma | priya@dsu.edu.in | Top DSA teacher, 2 sessions, Bronze badge |
| Arjun Nair | arjun@dsu.edu.in | System Design teacher, placed at Flipkart |
| Rahul Kumar | rahul@dsu.edu.in | Learner, also teaches Networks |
| Sneha Iyer | sneha@dsu.edu.in | React + UI/UX teacher |
| Dev Patel | dev@dsu.edu.in | DBMS + OS teacher |

### 4. Frontend setup

```bash
cd client

# Install dependencies
npm install

# Start dev server (proxies /api to localhost:5000 automatically)
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register (sends OTP to console in dev) |
| POST | `/api/auth/verify` | — | Verify OTP, returns tokens |
| POST | `/api/auth/login` | — | Login, returns tokens |
| POST | `/api/auth/refresh` | Refresh token | Get new access token |
| GET | `/api/users/me` | ✓ | Get own full profile |
| GET | `/api/users/:id` | — | Get public profile |
| PUT | `/api/users/:id` | ✓ | Update own profile |
| GET | `/api/skills/teach` | — | Browse teachers (filterable) |
| POST | `/api/skills/teach` | ✓ | Add teach listing |
| PUT | `/api/skills/teach/:id` | ✓ | Update/pause listing |
| DELETE | `/api/skills/teach/:id` | ✓ | Delete listing |
| GET | `/api/skills/learn` | ✓ | Get own learn listings |
| POST | `/api/skills/learn` | ✓ | Add learn listing |
| GET | `/api/skills/recommendations` | ✓ | Top 3 matched teachers |
| POST | `/api/sessions` | ✓ | Request a session |
| GET | `/api/sessions/my` | ✓ | My sessions (filterable by role/status) |
| GET | `/api/sessions/:id` | ✓ | Session detail |
| PUT | `/api/sessions/:id/accept` | ✓ | Accept session (teacher only) |
| PUT | `/api/sessions/:id/decline` | ✓ | Decline session (teacher only) |
| PUT | `/api/sessions/:id/complete` | ✓ | Mark complete |
| PUT | `/api/sessions/:id/cancel` | ✓ | Cancel (4hr rule for accepted) |
| PUT | `/api/sessions/:id/meeting-link` | ✓ | Set meeting link |
| POST | `/api/reviews` | ✓ | Submit post-session review |
| GET | `/api/reviews/user/:id` | — | Public reviews for a user |
| GET | `/api/leaderboard` | ✓ | Rankings (?subject= filter) |
| GET | `/api/notifications` | ✓ | Notification feed |
| PUT | `/api/notifications/read-all` | ✓ | Mark all read |
| PUT | `/api/notifications/:id/read` | ✓ | Mark one read |

---

## How the matching algorithm works

`GET /api/skills/recommendations` returns the top 3 teachers for the current user:

1. Fetches all the user's active learn listings (subjects they want to learn)
2. Queries all active teach listings for those subjects, excluding self
3. Scores each teacher:
   - Base score: **50** (subject matched)
   - Year proximity bonus: up to **+20** (same year = closer peer = more relevant)
   - Rating bonus: up to **+20** (avg rating × 4)
   - Experience bonus: up to **+10** (session count × 0.5)
4. Returns top 3 sorted by score

---

## Badge criteria

| Badge | Criteria |
|-------|----------|
| Subject Expert — Bronze | 5+ sessions in subject, avg rating ≥ 4.0 |
| Subject Expert — Silver | 15+ sessions in subject, avg rating ≥ 4.2 |
| Subject Expert — Gold | 30+ sessions in subject, avg rating ≥ 4.5 |
| Rising Star | First 3 sessions all rated ≥ 4.0 |

Badges are checked and awarded automatically after every review submission.

---

## Deployment

**Backend → Railway**
1. Push to GitHub
2. New project on railway.app → Deploy from GitHub → set root to `/server`
3. Add env vars from `server/.env` in Railway dashboard
4. For production, switch `DB_PATH` to a persistent volume path

**Frontend → Vercel**
1. New project on vercel.com → connect GitHub repo → set root to `/client`
2. Add environment variable: `VITE_API_URL=https://your-railway-url.railway.app/api`
3. Deploy

---

## Built with

- **Flask** — lightweight Python web framework
- **SQLite** — zero-config database, file-based
- **React 18** — component-based UI
- **Vite** — fast frontend build tool
- **Tailwind CSS** — utility-first styling
- **Redux Toolkit + RTK Query** — state management and API caching
- **flask-jwt-extended** — JWT authentication
- **bcrypt** — password hashing

---

*SkillSwap — built by Rahul Kumar, CSE 3rd Year, Dayananda Sagar University*
