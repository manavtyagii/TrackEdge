# TrackEdge

TrackEdge is a study tracking application designed to help students organize their academic work and monitor their study progress.

## Features

- Manage subjects
- Track assignments
- Record daily study hours
- Manage exams
- Store data using MongoDB

## Tech Stack

**Frontend:** React, Vite, CSS  
**Backend:** Node.js, Express.js  
**Database:** MongoDB, Mongoose

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd TRACKEDGE
```

### 2. Start the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
npm start
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite.

## Note

MongoDB connection details must be configured in the backend `.env` file. Never commit database credentials or secrets to GitHub.