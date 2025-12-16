// pages/api/payment_methods.js
import { pool } from '../../lib/db';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { userId, id } = req.query;
      const uid = userId ? parseInt(userId) : null;
      const pid = id ? parseInt(id) : null;
      
      if (!uid && !pid) {
        return res.status(400).json({ error: 'User ID or payment method ID is required' });
      }
      
      let query = `
        SELECT pm.*, u.name as user_name, u.email as user_email
        FROM payment_methods pm
        JOIN users u ON pm.user_id = u.id
        WHERE 1=1
      `;
      const params = [];
      
      if (pid) {
        query += ' AND pm.id = ?';
        params.push(pid);
      } else {
        query += ' AND pm.user_id = ?';
        params.push(uid);
      }
      
      query += ' ORDER BY pm.created_at DESC';
      
      const [methods] = await pool.query(query, params);
      return res.status(200).json(methods);
      
    } else if (req.method === 'POST') {
      const { userId, method, details } = req.body;
      const uid = parseInt(userId);
      
      if (!uid || !method) {
        return res.status(400).json({ error: 'User ID and payment method are required' });
      }
      
      // Check if user exists
      const [user] = await pool.query('SELECT id FROM users WHERE id = ?', [uid]);
      if (user.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const [result] = await pool.query(
        'INSERT INTO payment_methods (user_id, method, details) VALUES (?, ?, ?)',
        [uid, method, details || null]
      );
      
      const [newMethod] = await pool.query(
        `SELECT pm.*, u.name as user_name, u.email as user_email
         FROM payment_methods pm
         JOIN users u ON pm.user_id = u.id
         WHERE pm.id = ?`,
        [result.insertId]
      );
      
      return res.status(201).json({
        success: true,
        id: result.insertId,
        message: 'Payment method added successfully',
        paymentMethod: newMethod[0]
      });
      
    } else if (req.method === 'PUT') {
      const { id, method, details } = req.body;
      const pid = parseInt(id);
      
      if (!pid) {
        return res.status(400).json({ error: 'Payment method ID is required' });
      }
      
      const updates = [];
      const params = [];
      
      if (method !== undefined) {
        updates.push('method = ?');
        params.push(method);
      }
      
      if (details !== undefined) {
        updates.push('details = ?');
        params.push(details);
      }
      
      if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
      }
      
      params.push(pid);
      
      await pool.query(
        `UPDATE payment_methods SET ${updates.join(', ')} WHERE id = ?`,
        params
      );
      
      const [updatedMethod] = await pool.query(
        `SELECT pm.*, u.name as user_name, u.email as user_email
         FROM payment_methods pm
         JOIN users u ON pm.user_id = u.id
         WHERE pm.id = ?`,
        [pid]
      );
      
      if (updatedMethod.length === 0) {
        return res.status(404).json({ error: 'Payment method not found' });
      }
      
      return res.status(200).json(updatedMethod[0]);
      
    } else if (req.method === 'DELETE') {
      const { id } = req.query;
      const pid = parseInt(id);
      
      if (!pid) {
        return res.status(400).json({ error: 'Payment method ID is required' });
      }
      
      const [result] = await pool.query('DELETE FROM payment_methods WHERE id = ?', [pid]);
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Payment method not found' });
      }
      
      return res.status(200).json({ success: true, message: 'Payment method deleted successfully' });
      
    } else {
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Payment methods API error:', error);
    res.status(500).json({ error: 'Database error' });
  }
}