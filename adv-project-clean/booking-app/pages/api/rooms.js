// pages/api/rooms.js
import { pool } from '../../lib/db';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Get query parameters
      const { minPrice, maxPrice, capacity, available } = req.query;
      
      let query = 'SELECT * FROM rooms WHERE 1=1';
      const params = [];
      
      if (minPrice) {
        query += ' AND price >= ?';
        params.push(parseFloat(minPrice));
      }
      
      if (maxPrice) {
        query += ' AND price <= ?';
        params.push(parseFloat(maxPrice));
      }
      
      if (capacity) {
        query += ' AND capacity >= ?';
        params.push(parseInt(capacity));
      }
      
      if (available === 'true') {
        query += ' AND available = 1';
      } else if (available === 'false') {
        query += ' AND available = 0';
      }
      
      query += ' ORDER BY price ASC';
      
      const [rows] = await pool.query(query, params);
      return res.status(200).json(rows);
      
    } else if (req.method === 'POST') {
      const { name, description, price, capacity, amenities, images, available } = req.body;
      
      if (!name || !price) {
        return res.status(400).json({ error: 'Name and price are required' });
      }
      
      const [result] = await pool.query(
        `INSERT INTO rooms (name, description, price, capacity, amenities, images, available) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          name, 
          description || null, 
          parseFloat(price), 
          capacity ? parseInt(capacity) : 2, 
          amenities || null, 
          images || null,
          available !== undefined ? (available ? 1 : 0) : 1
        ]
      );
      
      const [newRoom] = await pool.query('SELECT * FROM rooms WHERE id = ?', [result.insertId]);
      
      return res.status(201).json({
        success: true,
        id: result.insertId,
        message: 'Room created successfully',
        room: newRoom[0]
      });
      
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('Rooms API error:', error);
    res.status(500).json({ error: 'Database error' });
  }
}