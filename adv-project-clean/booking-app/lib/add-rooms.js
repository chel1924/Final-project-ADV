// lib/add-rooms.js
const { pool } = require('./db');

async function addRooms() {
  try {
    console.log('Adding rooms...');
    await pool.query('DELETE FROM rooms');
    await pool.query(`
      INSERT INTO rooms (name, description, price, capacity, amenities, images) VALUES
      ('Deluxe Room', 'Spacious room with sea view', 150.00, 2, 'WiFi, TV, AC, Mini-bar', 'https://via.placeholder.com/400x300?text=Deluxe+Room'),
      ('Suite', 'Luxury suite with jacuzzi', 300.00, 4, 'WiFi, TV, AC, Kitchen, Jacuzzi', 'https://via.placeholder.com/400x300?text=Suite'),
      ('Standard Room', 'Comfortable budget room', 80.00, 2, 'WiFi, TV', 'https://via.placeholder.com/400x300?text=Standard+Room'),
      ('Family Room', 'Perfect for families', 200.00, 6, 'WiFi, TV, AC, Kitchen', 'https://via.placeholder.com/400x300?text=Family+Room'),
      ('Executive Suite', 'Executive suite with city view', 250.00, 3, 'WiFi, TV, AC, Mini-bar, Balcony', 'https://via.placeholder.com/400x300?text=Executive+Suite'),
      ('Penthouse', 'Top floor penthouse', 500.00, 5, 'WiFi, TV, AC, Kitchen, Jacuzzi, Terrace', 'https://via.placeholder.com/400x300?text=Penthouse'),
      ('Single Room', 'Cozy single room', 60.00, 1, 'WiFi, TV', 'https://via.placeholder.com/400x300?text=Single+Room'),
      ('Double Room', 'Comfortable double room', 100.00, 2, 'WiFi, TV, AC', 'https://via.placeholder.com/400x300?text=Double+Room'),
      ('Twin Room', 'Twin beds room', 110.00, 2, 'WiFi, TV, AC', 'https://via.placeholder.com/400x300?text=Twin+Room'),
      ('Queen Room', 'Room with queen bed', 120.00, 2, 'WiFi, TV, AC', 'https://via.placeholder.com/400x300?text=Queen+Room'),
      ('King Room', 'Room with king bed', 140.00, 2, 'WiFi, TV, AC, Mini-bar', 'https://via.placeholder.com/400x300?text=King+Room'),
      ('Presidential Suite', 'Luxury presidential suite', 600.00, 6, 'WiFi, TV, AC, Kitchen, Jacuzzi, Terrace, Butler', 'https://via.placeholder.com/400x300?text=Presidential+Suite'),
      ('Bungalow', 'Seaside bungalow', 180.00, 4, 'WiFi, TV, AC, Kitchen', 'https://via.placeholder.com/400x300?text=Bungalow'),
      ('Villa', 'Private villa', 400.00, 8, 'WiFi, TV, AC, Kitchen, Pool', 'https://via.placeholder.com/400x300?text=Villa'),
      ('Cabin', 'Mountain cabin', 90.00, 3, 'WiFi, TV, Fireplace', 'https://via.placeholder.com/400x300?text=Cabin'),
      ('Loft', 'Urban loft', 130.00, 2, 'WiFi, TV, AC, Kitchen', 'https://via.placeholder.com/400x300?text=Loft'),
      ('Studio', 'Artist studio', 85.00, 2, 'WiFi, TV, AC', 'https://via.placeholder.com/400x300?text=Studio'),
      ('Apartment', 'City apartment', 160.00, 4, 'WiFi, TV, AC, Kitchen', 'https://via.placeholder.com/400x300?text=Apartment'),
      ('Chalet', 'Alpine chalet', 220.00, 6, 'WiFi, TV, AC, Kitchen, Fireplace', 'https://via.placeholder.com/400x300?text=Chalet'),
      ('Resort Room', 'Beach resort room', 170.00, 2, 'WiFi, TV, AC, Balcony', 'https://via.placeholder.com/400x300?text=Resort+Room')
    `);
    console.log('Rooms added');
  } catch (e) {
    console.error(e);
  }
}

addRooms().then(() => process.exit(0));