# Copilot Instructions for Booking App

## Architecture Overview
This is a Next.js 16 (Pages Router) hotel booking application with MySQL database.

**Key Components:**
- **Frontend:** React 19 pages in `/pages`, styled with Tailwind CSS v4
- **Backend:** API routes in `/pages/api` using MySQL connection pool
- **Database:** MySQL with tables: users, rooms, bookings, reviews, payments, password_history, account_settings
- **Auth:** Client-side JWT tokens stored in localStorage, bcrypt password hashing

**Data Flow:**
- Client fetches data via REST API calls (e.g., `fetch('/api/rooms')`)
- No server-side auth middleware; authentication handled client-side
- User data persisted in localStorage as JSON

## Developer Workflows

**Database Setup:**
- Run `node lib/init-db.js` once to create MySQL tables
- Requires `.env.local` with DB_HOST, DB_USER, DB_PASSWORD, DB_NAME
- Uses mysql2 connection pool for queries

**Development:**
- `npm run dev` starts Next.js dev server on localhost:3000
- `npm run build` for production build
- `npm run lint` for ESLint checks

**API Patterns:**
- All API routes use `import { pool } from '../../lib/db'` for database access
- Queries use parameterized statements: `pool.query('SELECT * FROM users WHERE email = ?', [email])`
- Responses: `res.status(200).json(data)` or error objects

## Code Conventions

**Authentication:**
- Check auth in components: `const token = localStorage.getItem('token')`
- Redirect unauthenticated users: `router.replace('/login')`
- User data: `JSON.parse(localStorage.getItem('user'))`

**Database Interactions:**
- Always use connection pool, never direct mysql connections
- Foreign keys enforce relationships (e.g., bookings.user_id -> users.id)
- Timestamps auto-managed with CURRENT_TIMESTAMP

**Component Structure:**
- Use Layout component from `src/components/Layout.js` for consistent navigation
- Sidebar navigation for authenticated users with profile image
- Tailwind classes: dark theme with blue accents (bg-black, text-blue-400)

**File Organization:**
- Pages: `/pages` (index.js, dashboard.js, etc.)
- API: `/pages/api` (rooms.js, bookings.js, auth/login.js)
- Shared: `/lib` (db.js, init-db.js)
- Components: `/src/components` (Layout.js)
- Styles: `/src/styles/globals.css`

## Common Patterns

**Fetching Rooms:**
```javascript
useEffect(() => {
  fetch('/api/rooms')
    .then(res => res.json())
    .then(data => setRooms(data));
}, []);
```

**User Bookings:**
- GET `/api/bookings?userId=123` or header `x-user-id: 123`
- Joins bookings with rooms and users tables

**Room Creation:**
- POST `/api/rooms` with {name, description, price, capacity, amenities, images}
- Returns {success: true, id: insertId}

**JWT Token Creation:**
```javascript
const token = jwt.sign({id, email, role}, process.env.JWT_SECRET, {expiresIn: '7d'});
```

Avoid server-side auth checks in API routes; rely on client-side validation.