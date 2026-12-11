# TrackEdge

TrackEdge is a full-stack student productivity and academic progress tracking application. It helps students organize their subjects, monitor syllabus completion, manage exams and assignments, and track daily study hours.

## Live Demo

- Website: https://trackedge-frontend.onrender.com
- GitHub: https://github.com/manavtyagii/TrackEdge

## Features

- User signup and login
- Separate academic data for different users
- Dashboard for academic progress
- Add, edit, and delete subjects
- Chapter and syllabus progress tracking
- Exam management
- Assignment management
- Daily study hours tracking
- Today and last 7 days study summaries
- MongoDB database persistence

## Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT, bcryptjs
- **Deployment:** Render
- **Version Control:** Git and GitHub

## Project Structure

```text
TrackEdge/
├── frontend/
├── server/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/manavtyagii/TrackEdge.git
cd TrackEdge
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite.

## Deployment

TrackEdge is deployed using Render, with MongoDB Atlas as its database.

- Frontend: Render Static Site
- Backend: Render Web Service
- Database: MongoDB Atlas

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected backend routes help keep user data separate.
- Environment variables store sensitive configuration.
- Never commit database credentials or secrets to GitHub.

## Future Improvements

- Academic performance analytics
- Detailed study reports
- Improved dashboard visualizations
- Additional productivity features

---

**Built to help students stay organized, consistent, and on track with their academic goals.**
