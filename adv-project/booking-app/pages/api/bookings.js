// pages/api/bookings.js
import { pool } from '../../lib/db';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const userId = req.headers['x-user-id'] || req.query.userId;
      const { bookingId } = req.query;
      
      if (bookingId) {
        // Get specific booking
        const [bookings] = await pool.query(`
          SELECT b.*, 
                 r.name as room_name, r.description as room_description, r.price as room_price, 
                 r.images as room_image, r.capacity as room_capacity,
                 u.name as user_name, u.email as user_email
          FROM bookings b
          JOIN rooms r ON b.room_id = r.id
          JOIN users u ON b.user_id = u.id
          WHERE b.id = ?
        `, [bookingId]);
        
        if (bookings.length === 0) {
          return res.status(404).json({ error: 'Booking not found' });
        }
        
        return res.status(200).json(bookings[0]);
      }
      
      if (userId) {
        // Get user's bookings
        const [bookings] = await pool.query(`
          SELECT b.*, 
                 r.name as room_name, r.description as room_description, r.price as room_price, 
                 r.images as room_image, r.capacity as room_capacity
          FROM bookings b
          JOIN rooms r ON b.room_id = r.id
          WHERE b.user_id = ?
          ORDER BY b.created_at DESC
        `, [userId]);
        
        return res.status(200).json(bookings);
      }
      
      // Get all bookings (admin only - add auth check)
      const [bookings] = await pool.query(`
        SELECT b.*, 
               u.name as user_name, u.email as user_email,
               r.name as room_name, r.price as room_price
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN rooms r ON b.room_id = r.id
        ORDER BY b.created_at DESC
      `);
      
      return res.status(200).json(bookings);
      
    } else if (req.method === 'POST') {
      const { roomId, checkIn, checkOut, paymentMethod, userEmail } = req.body;
      
      if (!roomId || !checkIn || !checkOut || !userEmail) {
        return res.status(400).json({ error: 'Room ID, check-in, check-out, and user email are required' });
      }
      
      // Validate dates
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (checkInDate < today) {
        return res.status(400).json({ error: 'Check-in date cannot be in the past' });
      }
      
      if (checkOutDate <= checkInDate) {
        return res.status(400).json({ error: 'Check-out date must be after check-in date' });
      }
      
      // Get user ID from email
      const [userRows] = await pool.query('SELECT id FROM users WHERE email = ?', [userEmail]);
      if (userRows.length === 0) {
        return res.status(400).json({ error: 'User not found' });
      }
      const userId = userRows[0].id;
      
      // Check room availability
      const [room] = await pool.query(
        'SELECT available, price FROM rooms WHERE id = ?',
        [roomId]
      );
      
      if (room.length === 0) {
        return res.status(404).json({ error: 'Room not found' });
      }
      
      if (!room[0].available) {
        return res.status(400).json({ error: 'Room is not available' });
      }
      
      // Check for conflicting bookings
      const [conflicts] = await pool.query(`
        SELECT id FROM bookings 
        WHERE room_id = ? 
          AND status != 'cancelled'
          AND (
            (check_in <= ? AND check_out > ?) OR
            (check_in < ? AND check_out >= ?) OR
            (check_in >= ? AND check_out <= ?)
          )
      `, [roomId, checkIn, checkIn, checkOut, checkOut, checkIn, checkOut]);
      
      if (conflicts.length > 0) {
        return res.status(400).json({ error: 'Room is already booked for these dates' });
      }
      
      // Calculate total price based on nights
      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const totalPrice = (room[0].price * nights).toFixed(2);
      
      // Create booking
      const [result] = await pool.query(
        `INSERT INTO bookings (user_id, room_id, check_in, check_out, total_price, status) 
         VALUES (?, ?, ?, ?, ?, 'pending')`,
        [userId, roomId, checkIn, checkOut, totalPrice]
      );
      
      const bookingId = result.insertId;
      
      // Create payment record
      await pool.query(
        'INSERT INTO payments (booking_id, amount, method, status) VALUES (?, ?, ?, ?)',
        [bookingId, totalPrice, paymentMethod || 'pending', 'pending']
      );
      
      return res.status(201).json({
        success: true,
        id: bookingId,
        message: 'Booking created successfully',
        totalPrice: parseFloat(totalPrice),
        nights
      });
      
    } else if (req.method === 'PUT') {
      const { bookingId, status } = req.body;
      
      if (!bookingId || !status) {
        return res.status(400).json({ error: 'Booking ID and status are required' });
      }
      
      if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      await pool.query(
        'UPDATE bookings SET status = ? WHERE id = ?',
        [status, bookingId]
      );
      
      const [booking] = await pool.query(`
        SELECT b.*, 
               r.name as room_name, r.price as room_price,
               u.name as user_name, u.email as user_email
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        JOIN users u ON b.user_id = u.id
        WHERE b.id = ?
      `, [bookingId]);
      
      return res.status(200).json(booking[0]);
      
    } else {
      res.setHeader('Allow', ['GET', 'POST', 'PUT']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Bookings API error:', error);
    res.status(500).json({ error: 'Database error' });
  }
}