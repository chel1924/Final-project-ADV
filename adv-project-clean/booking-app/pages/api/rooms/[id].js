import { pool } from '../../../lib/db';

export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) return res.status(400).json({ error: 'Missing room ID' });

  try {
    const [rows] = await pool.query('SELECT * FROM rooms WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // return the first row (room)
    return res.status(200).json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}
