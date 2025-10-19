# Authentication System

This document describes the authentication system implemented for HealthMate.

## Features

- **User Registration**: Users can create accounts with name, email, and password
- **User Login**: Secure login with email and password
- **JWT Authentication**: Token-based authentication for API requests
- **Protected Routes**: All API endpoints require authentication
- **Session Management**: Automatic token validation and refresh
- **Secure Password Storage**: Passwords are hashed using bcrypt

## Backend Authentication

### Dependencies Added
- `bcryptjs`: For password hashing
- `jsonwebtoken`: For JWT token generation and verification

### New Files
- `backend/auth.js`: Authentication logic and middleware
- `backend/users.json`: User data storage (auto-created)

### API Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Protected Endpoints
All existing endpoints now require authentication:
- `POST /api/upload` - File upload
- `POST /api/ai-summary` - AI summary generation
- `GET /api/reports` - Get user reports

## Frontend Authentication

### New Components
- `Login.tsx` - Login form component
- `Register.tsx` - Registration form component
- `AuthContext.tsx` - Authentication state management

### New Pages
- `/auth` - Authentication page (login/register)

### Updated Components
- `Layout.tsx` - Added authentication UI
- `index.tsx` - Protected dashboard with authentication
- `Upload.tsx` - Added authentication headers

## How to Use

1. **Start the backend server**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Start the frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access the application**:
   - Visit `http://localhost:3000`
   - You'll be redirected to `/auth` if not logged in
   - Register a new account or login with existing credentials
   - Access the dashboard after successful authentication

## Security Features

- Passwords are hashed using bcrypt with salt rounds
- JWT tokens expire after 7 days
- All API requests include authentication headers
- Token validation on every protected request
- Automatic logout on token expiration

## User Data Storage

User data is stored in `backend/users.json` with the following structure:
```json
[
  {
    "id": "unique_id",
    "name": "User Name",
    "email": "user@example.com",
    "password": "hashed_password",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

## Environment Variables

Add these to your `.env` file in the backend directory:
```
JWT_SECRET=your-secret-key-change-in-production
PORT=5000
FRONTEND_URL=http://localhost:3000
```
