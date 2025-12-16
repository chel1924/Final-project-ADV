// lib/init-db.js - Run this once to create tables
const { pool } = require('./db');

async function initDatabase() {
  try {
    console.log('📦 Creating database if not exists...');
    await pool.query('CREATE DATABASE IF NOT EXISTS hotel_booking');
    await pool.query('USE hotel_booking');
    
    console.log('📦 Creating database tables...');
    
    // Users table (for your auth system)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        profile_image TEXT,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // Rooms table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS rooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        capacity INT DEFAULT 2,
        amenities TEXT,
        images TEXT,
        available BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Bookings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        room_id INT NOT NULL,
        check_in DATE NOT NULL,
        check_out DATE NOT NULL,
        total_price DECIMAL(10, 2) NOT NULL,
        status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
      )
    `);
    
    // Reviews table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        room_id INT NOT NULL,
        rating INT CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        photo_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
      )
    `);
    
    // Payments table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        method VARCHAR(50),
        status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
        transaction_id VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
      )
    `);
    
    // Password History table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS password_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        old_password VARCHAR(255),
        new_password VARCHAR(255),
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Account Settings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS account_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        setting_key VARCHAR(100) NOT NULL,
        setting_value TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Payment Methods table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payment_methods (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        method VARCHAR(50) NOT NULL,
        details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    console.log('✅ Database tables created successfully!');
    
    // Add sample data if empty
    const [rooms] = await pool.query('SELECT COUNT(*) as count FROM rooms');
    if (rooms[0].count < 20) {
      console.log('📝 Adding sample rooms...');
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
    }
    
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

// Run if called directly
if (require.main === module) {
  initDatabase().then(() => {
    console.log('🎉 Database setup complete!');
    process.exit(0);
  });
}

module.exports = { initDatabase };