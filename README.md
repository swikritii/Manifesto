# Manifesto

Tagline: Draft your future. Pin your dreams. Live your goals.

Manifesto is a full-stack web application designed to help users track goals, build routines, and visualize their progress on an interactive drag-and-drop board. It integrates goal tracking, daily checklists, affirmations, and letters to your future self in a beautiful, dynamic workspace.

## Tech Stack

**Frontend:**
- React & Vite
- Tailwind CSS (with custom pastel theme)
- Framer Motion
- @dnd-kit (drag and drop)
- React Router v6
- Axios
- Canvas Confetti & html2canvas

**Backend:**
- Node.js & Express
- PostgreSQL with Prisma ORM
- JWT Authentication & bcrypt
- Cloudinary SDK
- Node-cron

## Setup Instructions

1. **Clone the repository.**
2. **Install dependencies:**
   - In the `client` folder: `npm install`
   - In the `server` folder: `npm install`
3. **Set up Environment Variables:**
   - Copy `.env.example` to `.env` in the `server` folder and fill in the values.
4. **Database Setup:**
   - Run `npx prisma db push` inside the `server` folder to create the tables.
5. **Start Dev Servers:**
   - Frontend: `npm run dev` in `client`
   - Backend: `npm run dev` in `server`
