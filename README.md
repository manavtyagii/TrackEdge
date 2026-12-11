# TrackEdge

**TrackEdge** is a full-stack student productivity and academic progress tracking application. It helps students organize their subjects, monitor syllabus completion, manage exams and assignments, and track daily study hours through a centralized dashboard.

## Live Demo

- **Website:** https://trackedge-frontend.onrender.com
- **GitHub Repository:** https://github.com/manavtyagii/TrackEdge

## Features

- **User Authentication:** Secure signup and login using email and password.
- **Multi-User Support:** Separate accounts and academic data for different users.
- **Dashboard:** Overview of academic progress and study activity.
- **Subject Management:** Add, edit, and delete subjects.
- **Chapter Tracking:** Organize chapters and monitor syllabus completion.
- **Exam Management:** Keep track of upcoming exams.
- **Assignment Management:** Organize and manage academic assignments.
- **Daily Study Tracker:** Record study hours and monitor daily and weekly progress.
- **Database Persistence:** Store user and academic data in MongoDB.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Deployment | Render |
| Version Control | Git, GitHub |

## Project Structure

```text
TrackEdge/
├── frontend/       # React frontend
├── server/         # Node.js and Express backend
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/manavtyagii/TrackEdge.git
cd TrackEdge
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
```

Start the backend:

```bash
npm start
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

## Deployment

The application is deployed using **Render**:

- Frontend: Render Static Site
- Backend: Render Web Service
- Database: MongoDB Atlas

## Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- User-specific data is protected through authenticated backend routes.
- Environment variables are used for sensitive configuration.
- Database credentials and secrets should never be committed to GitHub.

## Future Improvements

- Academic performance analytics
- More detailed study reports
- Improved dashboard visualizations
- Additional productivity features

---

**Built to help students stay organized, consistent, and on track with their academic goals.**
