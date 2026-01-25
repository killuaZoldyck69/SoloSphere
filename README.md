# SoloSphere - Micro Job Marketplace

A full-stack MERN application for posting and bidding on micro-jobs. Built with React (Vite), Express.js, MongoDB, and Firebase Authentication. SoloSphere connects clients with freelancers for tasks like Web Design, Development, Writing, and more.

## Project Structure

```
SoloSphere/
├── client/          # React frontend with Vite
├── server/          # Express.js backend
└── README.md
```

## Features

- **User Authentication**: Firebase Authentication with Google Sign-In and Email/Password
- **Job Posting**: Create and manage micro-job listings
- **Bidding System**: Place bids on jobs and manage bid requests
- **Category Filtering**: Browse jobs by category (Design, Development, Writing, Marketing, etc.)
- **Real-time Updates**: TanStack Query for efficient data fetching and caching

## Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- Firebase project with Authentication enabled

## Setup Instructions

### Server Setup

1. Navigate to the server directory:

```bash
cd server
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):

```env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=your-firebase-private-key
FIREBASE_CLIENT_EMAIL=your-firebase-client-email
PORT=5000
CLIENT_URL=http://localhost:5173
```

4. Start the server:

```bash
npm start
# or for development with auto-reload
npm run dev
```

### Client Setup

1. Navigate to the client directory:

```bash
cd client
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-firebase-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
```

4. Start the development server:

```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/jwt` - Exchange Firebase token for JWT (sets HttpOnly cookie)
- `POST /api/jwt/logout` - Logout (clears cookie)

### Jobs

- `POST /api/jobs` - Create a new job (protected)
- `GET /api/jobs?category=...` - Get all jobs or filter by category
- `GET /api/job/:id` - Get single job details with bids
- `GET /api/my-jobs/:email` - Get jobs posted by a user

### Bids

- `POST /api/bids` - Place a bid on a job (protected)
- `GET /api/my-bids/:email` - Get bids made by a user
- `PATCH /api/bid-status/:id` - Update bid status (Accept/Reject, protected)

## Technologies Used

### Frontend

- React 18
- Vite
- React Router DOM v6
- TanStack Query
- Axios
- Firebase (Authentication)
- Tailwind CSS
- Shadcn UI

### Backend

- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (JSON Web Tokens)
- Firebase Admin SDK
- Cookie Parser
- CORS

## Authentication Flow

1. User authenticates with Firebase on the client
2. Client receives Firebase ID token
3. Client sends token to `POST /api/jwt` endpoint
4. Server verifies Firebase token using Firebase Admin SDK
5. Server generates JWT and sets it in HttpOnly cookie
6. Subsequent requests automatically include cookie
7. Server middleware verifies JWT from cookie

## Development

The application uses a monorepo structure. To run both client and server:

1. Start the server (from `server/` directory):

```bash
npm start
```

2. Start the client (from `client/` directory in a new terminal):

```bash
npm run dev
```

The client will be available at `http://localhost:5173` and the server at `http://localhost:5000`.

## License

ISC
