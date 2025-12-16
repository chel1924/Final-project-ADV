import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { pool } from '../../lib/db';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method === 'GET') {
    // Fetch reviews for a room
    const { roomId } = req.query;
    if (!roomId) return res.status(400).json([]);
    
    try {
      const [rows] = await pool.query(
        `SELECT r.id, r.rating, r.comment, r.photo_url, r.created_at, u.email AS user_name
         FROM reviews r
         JOIN users u ON r.user_id = u.id
         WHERE r.room_id = ?`,
        [roomId]
      );
      return res.status(200).json(rows || []); // always return array
    } catch (err) {
      console.error(err);
      return res.status(500).json([]); // fallback empty array
    }
  }

  if (req.method === 'POST') {
    // Submit a new review
    const uploadDir = path.join(process.cwd(), 'public/uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    const form = formidable({
      uploadDir,
      keepExtensions: true,
    });

    form.parse(req, async (err, fields, files) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Upload error' });
      }

      const { userEmail, roomId, rating, comment } = fields;
        const photo = files.photo ? files.photo[0] : null;  // Get first file from array

      if (!userEmail || !roomId || !rating) {
  return res.status(400).json({ error: 'Missing fields' });
}

let photoUrl = null;
if (photo) {
  const fileName = path.basename(photo.filepath);
  photoUrl = `/uploads/${fileName}`;
}

      try {
        const [userRows] = await pool.query(
          'SELECT id FROM users WHERE email = ?',
          [userEmail]
        );

        if (!userRows.length) {
          return res.status(400).json({ error: 'User not found' });
        }

        const [result] = await pool.query(
          `INSERT INTO reviews (user_id, room_id, rating, comment, photo_url)
           VALUES (?, ?, ?, ?, ?)`,
          [userRows[0].id, roomId, rating, comment || null, photoUrl]
        );

        // Return the new review for frontend
        return res.status(201).json({
          id: result.insertId,
          user_name: userEmail,
          rating: parseInt(rating),
          comment: comment || '',
          photo_url: photoUrl,
          created_at: new Date().toISOString(),
        });
      } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Database error' });
      }
    });

    return;
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
