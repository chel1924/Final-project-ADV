import { pool } from '../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id, name, password, profileImage } = req.body;
    const userId = parseInt(id);

    console.log('Updating user ID:', userId, 'with:', { name, password: password ? '***' : undefined, profileImage: profileImage ? 'yes' : 'no' });

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }

    if (profileImage) {
      updates.push('profile_image = ?');
      params.push(profileImage);
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.push('password = ?');
      params.push(hashedPassword);

      // TEMPORARILY DISABLED (causing internal server error)
      // await pool.query(
      //   'INSERT INTO password_history (user_id, password) VALUES (?, ?)',
      //   [userId, hashedPassword]
      // );
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    params.push(userId);

    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    console.log('Update executed for user ID:', userId);

    // Check DB after update
    const [check] = await pool.query('SELECT name, profile_image FROM users WHERE id = ?', [userId]);
    console.log('DB check after update - name:', check[0]?.name, 'profile_image:', check[0]?.profile_image ? 'set' : 'null');

    // 🔥 FETCH UPDATED USER (THIS WAS MISSING)
    const [rows] = await pool.query(
      'SELECT id, name, email, profile_image, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // ✅ RETURN USER OBJECT
    return res.status(200).json(rows[0]);

  } catch (error) {
    console.error('USER UPDATE ERROR:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}