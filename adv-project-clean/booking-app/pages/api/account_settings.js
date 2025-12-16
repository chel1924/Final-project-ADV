// pages/api/account_settings.js
import { pool } from '../../lib/db';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { userId, settingKey } = req.query;
      
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }
      
      let query = `
        SELECT as.*, u.name as user_name, u.email as user_email
        FROM account_settings as
        JOIN users u ON as.user_id = u.id
        WHERE as.user_id = ?
      `;
      const params = [userId];
      
      if (settingKey) {
        query += ' AND as.setting_key = ?';
        params.push(settingKey);
      }
      
      query += ' ORDER BY as.created_at DESC';
      
      const [settings] = await pool.query(query, params);
      return res.status(200).json(settings);
      
    } else if (req.method === 'POST') {
      const { userId, settingKey, settingValue } = req.body;
      
      if (!userId || !settingKey) {
        return res.status(400).json({ error: 'User ID and setting key are required' });
      }
      
      // Check if user exists
      const [user] = await pool.query('SELECT id FROM users WHERE id = ?', [userId]);
      if (user.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Check if setting already exists
      const [existing] = await pool.query(
        'SELECT id FROM account_settings WHERE user_id = ? AND setting_key = ?',
        [userId, settingKey]
      );
      
      if (existing.length > 0) {
        // Update existing setting
        await pool.query(
          'UPDATE account_settings SET setting_value = ? WHERE user_id = ? AND setting_key = ?',
          [settingValue || null, userId, settingKey]
        );
        
        const [updated] = await pool.query(
          `SELECT as.*, u.name as user_name, u.email as user_email
           FROM account_settings as
           JOIN users u ON as.user_id = u.id
           WHERE as.user_id = ? AND as.setting_key = ?`,
          [userId, settingKey]
        );
        
        return res.status(200).json({
          success: true,
          message: 'Setting updated successfully',
          setting: updated[0]
        });
      } else {
        // Create new setting
        const [result] = await pool.query(
          'INSERT INTO account_settings (user_id, setting_key, setting_value) VALUES (?, ?, ?)',
          [userId, settingKey, settingValue || null]
        );
        
        const [newSetting] = await pool.query(
          `SELECT as.*, u.name as user_name, u.email as user_email
           FROM account_settings as
           JOIN users u ON as.user_id = u.id
           WHERE as.id = ?`,
          [result.insertId]
        );
        
        return res.status(201).json({
          success: true,
          id: result.insertId,
          message: 'Setting created successfully',
          setting: newSetting[0]
        });
      }
      
    } else if (req.method === 'PUT') {
      const { id, settingValue } = req.body;
      
      if (!id) {
        return res.status(400).json({ error: 'Setting ID is required' });
      }
      
      await pool.query(
        'UPDATE account_settings SET setting_value = ? WHERE id = ?',
        [settingValue || null, id]
      );
      
      const [updated] = await pool.query(
        `SELECT as.*, u.name as user_name, u.email as user_email
         FROM account_settings as
         JOIN users u ON as.user_id = u.id
         WHERE as.id = ?`,
        [id]
      );
      
      if (updated.length === 0) {
        return res.status(404).json({ error: 'Setting not found' });
      }
      
      return res.status(200).json(updated[0]);
      
    } else if (req.method === 'DELETE') {
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({ error: 'Setting ID is required' });
      }
      
      const [result] = await pool.query('DELETE FROM account_settings WHERE id = ?', [id]);
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Setting not found' });
      }
      
      return res.status(200).json({ success: true, message: 'Setting deleted successfully' });
      
    } else {
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Account settings API error:', error);
    res.status(500).json({ error: 'Database error' });
  }
}

