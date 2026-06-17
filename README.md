# Dreams Catering - Full Stack Website

A premium full-stack catering website with a GSAP-powered cinematic frontend and a robust Node.js/Express/MySQL backend.

## 🚀 Features
- **Cinematic Frontend**: High-fidelity scroll animations using GSAP and Framer Motion.
- **Dynamic Menu**: Real-time menu management with categories and pricing.
- **Visual Gallery**: Admin-controlled gallery with masonry layout and lightbox.
- **Booking System**: Integrated enquiry form for leads and bookings.
- **Admin Dashboard**: Secure JWT-protected portal for site-wide management.

## 🛠️ Tech Stack
- **Frontend**: React, Vite, GSAP, Framer Motion, Tailwind CSS.
- **Backend**: Node.js, Express.
- **Database**: MySQL.
- **Auth**: JWT, Bcrypt.

## 📦 Structure
- `/Dreams`: Frontend application (Vite).
- `/backend`: API server and database logic.

## 🚦 Getting Started
1. Clone the repo.
2. Setup MySQL and import `backend/schema.sql`.
3. Configure `backend/.env` with your DB credentials.
4. Run `npm install` in both `/Dreams` and `/backend`.
5. Start backend: `node server.js` (in `/backend`).
6. Start frontend: `npm run dev` (in `/Dreams`).

## 🔑 Default Admin
- **URL**: `/admin/login`
- **User**: `admin@dreamscatering.com`
- **Pass**: `admin123`
