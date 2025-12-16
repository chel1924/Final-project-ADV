// pages/api/payments.js
import { pool } from '../../lib/db';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { bookingId, userId, status } = req.query;
      
      let query = `
        SELECT p.*, 
               b.user_id, b.room_id, b.check_in, b.check_out, b.total_price as booking_total,
               u.name as user_name, u.email as user_email,
               r.name as room_name
        FROM payments p
        JOIN bookings b ON p.booking_id = b.id
        JOIN users u ON b.user_id = u.id
        JOIN rooms r ON b.room_id = r.id
        WHERE 1=1
      `;
      const params = [];
      
      if (bookingId) {
        query += ' AND p.booking_id = ?';
        params.push(bookingId);
      }
      
      if (userId) {
        query += ' AND b.user_id = ?';
        params.push(userId);
      }
      
      if (status) {
        query += ' AND p.status = ?';
        params.push(status);
      }
      
      query += ' ORDER BY p.created_at DESC';
      
      const [payments] = await pool.query(query, params);
      return res.status(200).json(payments);
      
    } else if (req.method === 'POST') {
      const { bookingId, amount, method, transactionId } = req.body;
      
      if (!bookingId || !amount) {
        return res.status(400).json({ error: 'Booking ID and amount are required' });
      }
      
      // Check if booking exists
      const [booking] = await pool.query('SELECT id, total_price FROM bookings WHERE id = ?', [bookingId]);
      if (booking.length === 0) {
        return res.status(404).json({ error: 'Booking not found' });
      }
      
      const [result] = await pool.query(
        `INSERT INTO payments (booking_id, amount, method, status, transaction_id) 
         VALUES (?, ?, ?, 'pending', ?)`,
        [bookingId, parseFloat(amount), method || null, transactionId || null]
      );
      
      const [newPayment] = await pool.query(
        `SELECT p.*, 
                b.user_id, b.room_id, b.check_in, b.check_out,
                u.name as user_name, u.email as user_email,
                r.name as room_name
         FROM payments p
         JOIN bookings b ON p.booking_id = b.id
         JOIN users u ON b.user_id = u.id
         JOIN rooms r ON b.room_id = r.id
         WHERE p.id = ?`,
        [result.insertId]
      );
      
      return res.status(201).json({
        success: true,
        id: result.insertId,
        message: 'Payment created successfully',
        payment: newPayment[0]
      });
      
    } else if (req.method === 'PUT') {
      const { paymentId, status, transactionId } = req.body;
      
      if (!paymentId || !status) {
        return res.status(400).json({ error: 'Payment ID and status are required' });
      }
      
      if (!['pending', 'completed', 'failed'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      const updates = [];
      const params = [];
      
      updates.push('status = ?');
      params.push(status);
      
      if (transactionId !== undefined) {
        updates.push('transaction_id = ?');
        params.push(transactionId);
      }
      
      params.push(paymentId);
      
      await pool.query(
        `UPDATE payments SET ${updates.join(', ')} WHERE id = ?`,
        params
      );
      
      // If payment is completed, update booking status
      if (status === 'completed') {
        const [payment] = await pool.query('SELECT booking_id FROM payments WHERE id = ?', [paymentId]);
        if (payment.length > 0) {
          await pool.query(
            'UPDATE bookings SET status = ? WHERE id = ?',
            ['confirmed', payment[0].booking_id]
          );
        }
      }
      
      const [updatedPayment] = await pool.query(
        `SELECT p.*, 
                b.user_id, b.room_id, b.check_in, b.check_out,
                u.name as user_name, u.email as user_email,
                r.name as room_name
         FROM payments p
         JOIN bookings b ON p.booking_id = b.id
         JOIN users u ON b.user_id = u.id
         JOIN rooms r ON b.room_id = r.id
         WHERE p.id = ?`,
        [paymentId]
      );
      
      return res.status(200).json(updatedPayment[0]);
      
    } else {
      res.setHeader('Allow', ['GET', 'POST', 'PUT']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Payments API error:', error);
    res.status(500).json({ error: 'Database error' });
  }
}

