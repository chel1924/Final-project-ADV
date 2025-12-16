# API Routes Documentation

All API routes are functional and match the database schema. The application uses ES6 imports consistently.

## Authentication Routes

### POST `/api/auth/login`
- Login user with email and password
- Returns JWT token and user data
- Requires: `email`, `password`

### POST `/api/auth/register`
- Register new user
- Returns user data (without password)
- Requires: `name`, `email`, `password`

## User Routes

### GET `/api/user`
- Get user by ID or email
- Query params: `id` or `email`

### PUT `/api/user`
- Update user profile
- Body: `id`, `name?`, `password?`, `profileImage?`
- Automatically handles password_history when password is updated

## Room Routes

### GET `/api/rooms`
- Get all rooms with optional filters
- Query params: `minPrice?`, `maxPrice?`, `capacity?`, `available?`

### POST `/api/rooms`
- Create new room
- Body: `name`, `description?`, `price`, `capacity?`, `amenities?`, `images?`, `available?`

### GET `/api/rooms/[id]`
- Get specific room by ID

### PUT `/api/rooms/[id]`
- Update room
- Body: `name?`, `description?`, `price?`, `capacity?`, `amenities?`, `images?`, `available?`

### DELETE `/api/rooms/[id]`
- Delete room

## Booking Routes

### GET `/api/bookings`
- Get bookings
- Query params: `userId?`, `bookingId?`
- Returns bookings with room and user details

### POST `/api/bookings`
- Create new booking
- Body: `roomId`, `checkIn`, `checkOut`, `paymentMethod?`, `userEmail`
- Automatically calculates total price based on nights
- Checks for date conflicts
- Creates payment record

### PUT `/api/bookings`
- Update booking status
- Body: `bookingId`, `status` (pending/confirmed/cancelled)

## Review Routes

### GET `/api/reviews`
- Get reviews
- Query params: `roomId?`, `userId?`
- Returns reviews with user details

### POST `/api/reviews`
- Create new review
- Body: `userEmail`, `roomId`, `rating` (1-5), `comment?`, `photoUrl?`

## Payment Routes

### GET `/api/payments`
- Get payments
- Query params: `bookingId?`, `userId?`, `status?`
- Returns payments with booking, user, and room details

### POST `/api/payments`
- Create payment record
- Body: `bookingId`, `amount`, `method?`, `transactionId?`

### PUT `/api/payments`
- Update payment status
- Body: `paymentId`, `status` (pending/completed/failed), `transactionId?`
- Automatically updates booking status to 'confirmed' when payment is completed

## Payment Methods Routes

### GET `/api/payment_methods`
- Get payment methods
- Query params: `userId?`, `id?`

### POST `/api/payment_methods`
- Add payment method for user
- Body: `userId`, `method`, `details?`

### PUT `/api/payment_methods`
- Update payment method
- Body: `id`, `method?`, `details?`

### DELETE `/api/payment_methods`
- Delete payment method
- Query params: `id`

## Account Settings Routes

### GET `/api/account_settings`
- Get account settings
- Query params: `userId`, `settingKey?`

### POST `/api/account_settings`
- Create or update setting (upsert)
- Body: `userId`, `settingKey`, `settingValue?`

### PUT `/api/account_settings`
- Update setting value
- Body: `id`, `settingValue`

### DELETE `/api/account_settings`
- Delete setting
- Query params: `id`

## Database Schema

The API routes match the following database tables:
- `users` - User accounts
- `rooms` - Hotel rooms
- `bookings` - Room bookings
- `reviews` - Room reviews
- `payments` - Payment records
- `payment_methods` - User payment methods
- `account_settings` - User account settings
- `password_history` - Password change history

## Environment Variables

Required in `.env.local`:
- `DB_HOST` - MySQL host (default: localhost)
- `DB_PORT` - MySQL port (default: 3306)
- `DB_USER` - MySQL user (default: root)
- `DB_PASSWORD` - MySQL password (default: empty)
- `DB_NAME` - Database name (default: hotel_booking)
- `JWT_SECRET` - Secret key for JWT tokens

## Running the Application

```bash
# Development (localhost only)
npm run dev

# Production build
npm run build
npm start
```

The dev server is configured to only listen on localhost (127.0.0.1) for security.

