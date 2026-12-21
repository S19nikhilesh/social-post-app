# 3W Social Post App

A mini social post application built as part of the 3W Full Stack Internship assignment.

## Features

- Email/password authentication
- Create posts with text, image, or both
- Public feed showing all posts
- Like and comment on posts
- Responsive UI inspired by TaskPlanet's Social page

## Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas
- **Testing:** Vitest + Supertest + mongodb-memory-server

## Project Structure
.
├── backend/ # Express API
└── frontend/ # React app

## Development Approach

This project follows **TDD** — tests are written before implementation.
Each feature has corresponding tests in the `tests/` folder.

## Getting Started

Setup instructions will be added as the project progresses.

## Run locally
    cd backend && npm install && cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
    npm run dev
    cd ../frontend && npm install && cp .env.example .env
    npm run dev

Tests: `cd backend && npm test`

## Deploy
- **Render** (root `backend`): build `npm install`, start `npm start`; set MONGO_URI, JWT_SECRET, CLIENT_URL.
- **Vercel** (root `frontend`): set VITE_API_URL to `https://<render-app>.onrender.com/api`.

