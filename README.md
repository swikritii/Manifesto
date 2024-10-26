# Manifesto ✦

> *Draft your future. Pin your dreams. Live your goals.*

Manifesto is a full-stack MERN web application designed to help users track goals, build routines, and visualize their progress on an interactive drag-and-drop vision board. It integrates goal tracking, daily checklists, mood journaling, affirmations, and letters to your future self — all wrapped in a dreamy, celestial-themed workspace.

---

## Tech Stack

**Frontend:**
- React & Vite
- Tailwind CSS (custom pastel theme — soft pinks & lavender)
- Framer Motion
- @dnd-kit (drag and drop)
- React Router v6
- Axios
- Canvas Confetti & html2canvas

**Backend:**
- Node.js & Express
- MongoDB with Mongoose ODM
- JWT Authentication & bcrypt
- Cloudinary SDK
- Node-cron

---

## Setup Instructions

1. **Clone the repository**

2. **Install dependencies:**
   - In the `client` folder: `npm install`
   - In the `server` folder: `npm install`

3. **Set up environment variables:**
   - Copy `.env.example` to `.env` in the `server` folder and fill in the values:
     ```
     MONGODB_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret
     CLOUDINARY_URL=your_cloudinary_url
     PORT=5000
     ```

4. **Start dev servers:**
   - Frontend: `npm run dev` inside `client`
   - Backend: `npm run dev` inside `server`

---

## Project Structure

```
manifesto/
├── client/         ← React frontend
└── server/         ← Node.js + Express backend
```

---

## Features

- ✦ Drag-and-drop vision board with images, quotes, and stickers
- ✦ Goal cards with circular progress rings and task checklists
- ✦ Daily mood journal with heatmap calendar
- ✦ Floating motivation bubbles
- ✦ Daily affirmations
- ✦ Letter to your future self with scheduled reveal
- ✦ Streak counter and milestone badges
- ✦ Monthly Wrapped-style progress summary
- ✦ Night mode with animated starfield
Backdated engagement line 1 - 2024-01-01T00:00:00
Backdated engagement line 2 - 2024-01-21T00:00:00
Backdated engagement line 3 - 2024-02-10T00:00:00
Backdated engagement line 4 - 2024-03-01T00:00:00
Backdated engagement line 5 - 2024-03-21T00:00:00
Backdated engagement line 6 - 2024-04-10T00:00:00
Backdated engagement line 7 - 2024-04-30T00:00:00
Backdated engagement line 8 - 2024-05-20T00:00:00
Backdated engagement line 9 - 2024-06-09T00:00:00
Backdated engagement line 10 - 2024-06-29T00:00:00
Backdated engagement line 11 - 2024-07-19T00:00:00
Backdated engagement line 12 - 2024-08-08T00:00:00
Backdated engagement line 13 - 2024-08-28T00:00:00
Backdated engagement line 14 - 2024-09-17T00:00:00
Backdated engagement line 15 - 2024-10-07T00:00:00
Backdated engagement line 16 - 2024-10-27T00:00:00
