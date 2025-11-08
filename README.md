# Todo App with Authentication

A full-stack todo application built with SvelteKit and PostgreSQL, featuring role-based authentication and authorization.

## Features

- User authentication with email/password
- Role-based access control (Admin/User)
- Secure session management with httpOnly cookies
- Password hashing with Argon2id
- User dashboard for managing todos
- Admin dashboard for viewing all users and their todos
- PostgreSQL database with Docker setup

## Tech Stack

- **Frontend**: SvelteKit 2.0, Svelte 5
- **Backend**: SvelteKit server routes
- **Database**: PostgreSQL 16
- **Authentication**: Argon2id password hashing
- **Session Management**: Cookie-based sessions
- **Containerization**: Docker & Docker Compose

## Project Structure

```
src/
├── lib/
│   └── server/
│       ├── db.js              # Database connection pool
│       ├── auth.js            # Password hashing & validation
│       └── session.js         # Session management
├── routes/
│   ├── +page.server.js        # Home redirect logic
│   ├── login/                 # Login page
│   ├── signup/                # Signup page
│   ├── todos/                 # User dashboard
│   ├── admin/                 # Admin dashboard
│   └── api/
│       ├── auth/              # Auth endpoints
│       ├── todos/             # Todo CRUD endpoints
│       └── admin/             # Admin endpoints
└── hooks.server.js            # Auth middleware

database/
└── init.sql                   # Database schema
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Docker and Docker Compose
- npm

### Installation

1. **Clone the repository** (if applicable) or navigate to the project directory:
   ```bash
   cd todo-svelte
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start PostgreSQL with Docker**:
   ```bash
   docker-compose up -d
   ```

   This will:
   - Start a PostgreSQL container on port 5432
   - Create the database with the schema from `database/init.sql`
   - Set up users, sessions, and todos tables

4. **Verify database is running**:
   ```bash
   docker ps
   ```

   You should see `todo-svelte-db` container running.

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser** and navigate to:
   ```
   http://localhost:5173
   ```

## Usage

### Creating an Account

1. Navigate to `/signup`
2. Enter your email and password (minimum 8 characters)
3. Select your role (User or Admin)
4. Click "Sign Up"

### User Dashboard

- **Users** are redirected to `/todos`
- Create new todos
- Mark todos as complete/incomplete
- Delete todos
- Logout

### Admin Dashboard

- **Admins** are redirected to `/admin`
- View all users
- Expand user details to see their todos
- Logout

### Routes

- `/` - Home (redirects based on auth status and role)
- `/login` - Login page
- `/signup` - Signup page
- `/todos` - User dashboard (protected, role: user)
- `/admin` - Admin dashboard (protected, role: admin)

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info

### Todos (User)

- `GET /api/todos` - Get current user's todos
- `POST /api/todos` - Create new todo
- `PATCH /api/todos/[id]` - Update todo
- `DELETE /api/todos/[id]` - Delete todo

### Admin

- `GET /api/admin/users` - Get all users with their todos (admin only)

## Security Features

1. **Password Security**
   - Argon2id hashing algorithm
   - Automatic salting
   - Minimum 8 character requirement

2. **Session Security**
   - HttpOnly cookies (XSS protection)
   - Secure flag for production (HTTPS only)
   - SameSite=Strict (CSRF protection)
   - 7-day expiration
   - Cryptographically random UUIDs

3. **Authorization**
   - Server-side role checking
   - Todo ownership verification
   - Protected routes in hooks.server.js

4. **Input Validation**
   - Email format validation
   - Password strength validation
   - Todo description sanitization
   - Parameterized SQL queries (SQL injection prevention)

## Database Schema

### Users Table
```sql
id SERIAL PRIMARY KEY
email VARCHAR(255) UNIQUE NOT NULL
password_hash VARCHAR(255) NOT NULL
role VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'user'))
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

### Sessions Table
```sql
id VARCHAR(255) PRIMARY KEY
user_id INTEGER NOT NULL REFERENCES users(id)
expires_at TIMESTAMP NOT NULL
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

### Todos Table
```sql
id SERIAL PRIMARY KEY
user_id INTEGER NOT NULL REFERENCES users(id)
description TEXT NOT NULL
completed BOOLEAN DEFAULT FALSE
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

## Environment Variables

The `.env` file contains:

```
DATABASE_URL=postgresql://todouser:todopass@localhost:5432/tododb
```

## Development

### Database Management

**Connect to PostgreSQL**:
```bash
docker exec -it todo-svelte-db psql -U todouser -d tododb
```

**View logs**:
```bash
docker-compose logs -f
```

**Stop database**:
```bash
docker-compose down
```

**Reset database** (⚠️ destroys all data):
```bash
docker-compose down -v
docker-compose up -d
```

### Building for Production

```bash
npm run build
npm run preview
```

## Troubleshooting

**Database connection errors**:
- Ensure Docker container is running: `docker ps`
- Check logs: `docker-compose logs postgres`
- Verify DATABASE_URL in `.env`

**Port already in use**:
- Stop existing PostgreSQL: `docker-compose down`
- Or change port in `docker-compose.yml`

**Session issues**:
- Clear browser cookies
- Check session hasn't expired (7 days)

## License

MIT
