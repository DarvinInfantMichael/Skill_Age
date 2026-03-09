# SkillSage AI Backend

Simple Express + MongoDB backend with authentication, role management, and multi-tenancy.

## Features

- **User Authentication**: JWT-based login/register
- **Role Management**: Super Admin, Institution Admin, Faculty, Student
- **Multi-tenancy**: Institution-based data separation
- **CRUD Operations**: Users, Institutions, Students, Faculty

## Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Create .env file**:
```bash
cp .env.example .env
```

3. **Update .env with your values**:
- Set your MongoDB URI
- Set a secure JWT secret
- Configure port if needed

4. **Start MongoDB** (if running locally):
```bash
# macOS with Homebrew
brew services start mongodb-community
```

5. **Run the server**:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Institutions (Super Admin only)
- `GET /api/institutions` - Get all institutions
- `GET /api/institutions/:id` - Get single institution
- `POST /api/institutions` - Create institution
- `PUT /api/institutions/:id` - Update institution
- `DELETE /api/institutions/:id` - Delete institution

### Users (Super Admin & Institution Admin)
- `GET /api/users` - Get all users (filtered by role)
- `GET /api/users/:id` - Get single user
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/students` - Get students (Institution Admin/Faculty)
- `GET /api/users/faculty` - Get faculty (Institution Admin)

## User Roles

1. **superadmin**: Full access to all institutions and users
2. **institutionadmin**: Manage users within their institution
3. **faculty**: View students in their institution
4. **student**: Basic access

## Example Requests

### Register Super Admin
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Super",
    "lastName": "Admin",
    "email": "admin@skillsage.com",
    "password": "admin123",
    "role": "superadmin"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@skillsage.com",
    "password": "admin123"
  }'
```

### Create Institution (requires super admin token)
```bash
curl -X POST http://localhost:3000/api/institutions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "ABC University",
    "code": "ABCU",
    "email": "info@abcu.edu",
    "phone": "1234567890",
    "address": {
      "city": "New York",
      "state": "NY",
      "country": "USA"
    }
  }'
```

### Create Student (requires institution admin token)
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@student.com",
    "password": "student123",
    "role": "student",
    "institution": "INSTITUTION_ID",
    "studentId": "STU001",
    "department": "Computer Science",
    "course": "B.Tech",
    "semester": 3
  }'
```

## AI Integration

The backend acts as a bridge between the frontend and the AI service. It handles:
- **Session Management**: Each chat session is stored in MongoDB.
- **AI Requests**: Forwards chat queries to the Python AI service.
- **Proxying**: Ensures secure and authorized communication with the AI models.

## Project Structure

```
backend/
├── config/
│   └── db.js              # Database connection
├── controllers/
│   ├── authController.js  # Authentication logic
│   ├── aiController.js    # AI Assistant logic
│   ├── institutionController.js
│   └── userController.js
├── middleware/
│   └── auth.js            # JWT & role verification
├── models/
│   ├── Institution.js
│   ├── AIChatSession.js   # Chat sessions
│   ├── AIChat.js          # Individual messages
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   ├── aiRoutes.js        # AI-related routes
│   ├── institutionRoutes.js
│   └── userRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js              # Entry point
```

## Notes

- All passwords are hashed using bcrypt
- JWT tokens expire in 30 days
- Multi-tenancy is enforced at the middleware level
- Institution admins can only manage users in their institution
- Super admins have access to all data
