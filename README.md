# 3W Social Post App

A full-stack social post application built as part of the **3W Full Stack Internship Assignment**.

**Live App:** https://social-post-chat.vercel.app

## Features

- User signup and login with JWT authentication.
- Create posts with text, images, or both.
- Public feed with pagination.
- Sort posts by All Posts, Most Liked, and Most Commented.
- Like and unlike posts.
- Add comments to posts.
- Responsive user interface.
- Image compression before uploading.

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** JWT, bcryptjs
- **Testing:** Vitest, Supertest, MongoDB Memory Server
- **Deployment:** Vercel, Render

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/posts` | Get paginated posts |
| POST | `/api/posts` | Create a post |
| POST | `/api/posts/:id/like` | Like or unlike a post |
| POST | `/api/posts/:id/comment` | Add a comment |

**Note:** Post creation, likes, and comments require JWT authentication.

## Testing

The backend uses Test-Driven Development (TDD) with Vitest and Supertest.

- Authentication tests: 4
- Post tests: 12
- **Total: 16 tests passing**

Run tests:

```bash
cd backend
npm test
```

## Run Locally

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env
```

Configure your `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

**2. Frontend**

```bash
cd frontend
npm install
cp .env.example .env
```

Configure your `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## Deployment

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render.
- **Database:** MongoDB Atlas.

**Live Application:** https://social-post-chat.vercel.app

**Backend API:** https://social-post-app-85pm.onrender.com