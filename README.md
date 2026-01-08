# Technext - URL Shortener Service

A full-stack web application that converts long URLs into short, shareable links with user authentication, click tracking, and a dashboard for managing shortened URLs.

## Project Structure

```
task/
├── backend/          # Node.js + TypeScript backend API
│   ├── src/
│   │   ├── database/ # Database configuration and migrations
│   │   ├── middleware/ # Authentication middleware
│   │   ├── models/   # Data models (User, URL)
│   │   ├── routes/   # API route handlers
│   │   └── index.ts  # Express server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/         # Next.js + TypeScript frontend
│   ├── app/          # Next.js app directory
│   ├── lib/          # Utility functions (API client, auth)
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Features

- **User Authentication**: Secure registration and login with JWT tokens
- **URL Shortening**: Convert long URLs to 6-8 character short codes
- **Click Tracking**: Track visits/clicks for each shortened URL
- **Dashboard**: View and manage all shortened URLs in a table format
- **Usage Limits**: Free tier limit of 100 URLs per user with upgrade alerts
- **Copy to Clipboard**: Easy sharing with one-click copy functionality

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```bash
createdb urlshortener
```

Or using PostgreSQL CLI:

```sql
CREATE DATABASE urlshortener;
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `backend` directory by copying `example.env`:

```bash
cp example.env .env
```

Then edit `.env` and update the values:

```env
PORT=8000
DATABASE_URL=postgresql://username:password@localhost:5432/urlshortener
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars
FRONTEND_URL=http://localhost:3000
```

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
# Or create manually with the values shown above
```

**Note**: Database migrations run automatically on server startup. No need to run migrations manually.

Start the development server:

```bash
npm run dev
```

The backend API will run on `http://localhost:8000`

### 3. Frontend Setup

Navigate to the frontend directory (in a new terminal):

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the `frontend` directory by copying `example.env`:

```bash
cp example.env .env.local
```

Then edit `.env.local` and update if needed:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Start the development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### Register User
- **POST** `/api/auth/register`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "token": "jwt-token",
    "user": {
      "id": 1,
      "email": "user@example.com"
    }
  }
  ```

#### Login
- **POST** `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "token": "jwt-token",
    "user": {
      "id": 1,
      "email": "user@example.com"
    }
  }
  ```

### URL Endpoints

#### Shorten URL
- **POST** `/api/urls/shorten`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "originalUrl": "https://example.com/very/long/url"
  }
  ```
- **Response**:
  ```json
  {
    "id": 1,
    "originalUrl": "https://example.com/very/long/url",
    "shortCode": "abc1234",
    "shortUrl": "http://localhost:8000/abc1234",
    "clickCount": 0,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
  ```

#### Get Dashboard Data
- **GET** `/api/urls/dashboard`
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "urls": [
      {
        "id": 1,
        "originalUrl": "https://example.com/very/long/url",
        "shortCode": "abc1234",
        "shortUrl": "http://localhost:8000/abc1234",
        "clickCount": 5,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "urlCount": 1,
    "maxUrls": 100
  }
  ```

#### Delete URL
- **DELETE** `/api/urls/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "message": "URL deleted successfully"
  }
  ```

### Redirect Endpoint

#### Redirect to Original URL
- **GET** `/:shortCode`
- **Response**: HTTP 302 redirect to original URL

## Design Decisions

1. **Technology Stack**:
   - Backend: Node.js with Express and TypeScript for type safety
   - Frontend: Next.js 14 with App Router for modern React development
   - Database: PostgreSQL for reliable data persistence
   - Authentication: JWT tokens stored in HTTP-only cookies via js-cookie

2. **Short Code Generation**:
   - Uses `nanoid` library to generate 7-character codes (configurable 6-8 range)
   - Ensures uniqueness by checking database before insertion

3. **Security**:
   - Passwords hashed using bcrypt with salt rounds of 10
   - JWT tokens expire after 7 days
   - Protected routes require authentication middleware
   - Input validation using Zod schema validation

4. **URL Limits**:
   - Free tier limited to 100 URLs per user
   - Server-side validation prevents exceeding limit
   - User-friendly error messages with upgrade prompts

5. **Click Tracking**:
   - Increments counter on each redirect
   - Asynchronous update to minimize redirect latency

## Known Limitations

1. **Upgrade Functionality**: The upgrade alert is displayed but actual upgrade/payment integration is not implemented (as per requirements)

2. **URL Validation**: Basic URL validation is performed, but edge cases may exist

3. **Rate Limiting**: No rate limiting implemented for API endpoints

4. **Analytics**: Basic click count only; no detailed analytics (time-based, referrer, etc.)

5. **Custom Short Codes**: Users cannot specify custom short codes

## Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 8000)
- `FRONTEND_URL`: Frontend URL for CORS (default: http://localhost:3000)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT token signing
- `NODE_ENV`: Environment (development/production)

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL`: Backend API base URL

## Running in Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## Testing the Application

1. Start the backend server
2. Start the frontend server
3. Navigate to `http://localhost:3000`
4. Register a new account or login
5. Shorten a URL from the dashboard
6. Click the short URL to test redirection
7. View click counts and manage URLs from the dashboard

## Git Repository

The project maintains a clean commit history with meaningful commit messages. Ensure all environment variables are set up before running the application.

## Support

For questions or issues, please contact: hr@technext.it

