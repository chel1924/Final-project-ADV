// setup-db.js - COMPLETE DATABASE SETUP SCRIPT
require('dotenv').config({ path: '.env.local' });
const mysql = require('mysql2/promise');

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🚀 Starting database setup...');
    console.log('📁 Project location:', __dirname);
    
    // Connect to MySQL without specifying database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });
    
    console.log('✅ Connected to MySQL server');
    
    // Create database if not exists
    const dbName = process.env.DB_NAME || 'hotel_booking';
    console.log(`📦 Creating database: ${dbName}`);
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    await connection.query(`USE ${dbName}`);
    console.log(`✅ Using database: ${dbName}`);
    
    // ===== CREATE TABLES =====
    
    // 1. Users table
    console.log('👤 Creating users table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // 2. Rooms table
    console.log('🏨 Creating rooms table...');
    await connection.query(`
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
    
    // 3. Bookings table
    console.log('📅 Creating bookings table...');
    await connection.query(`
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
    
    // 4. Reviews table
    console.log('⭐ Creating reviews table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        room_id INT NOT NULL,
        rating INT CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
      )
    `);
    
    // 5. Payments table
    console.log('💳 Creating payments table...');
    await connection.query(`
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
    
    console.log('✅ All tables created successfully!');
    
    // ===== ADD SAMPLE DATA =====
    
    // Check if rooms table is empty
    const [roomCount] = await connection.query('SELECT COUNT(*) as count FROM rooms');
    
    if (roomCount[0].count === 0) {
      console.log('📝 Adding sample rooms...');
      
      await connection.query(`
        INSERT INTO rooms (name, description, price, capacity, amenities) VALUES
        ('Deluxe Ocean View', 'Spacious room with breathtaking ocean view, king size bed', 250.00, 2, 'WiFi, TV, AC, Mini-bar, Sea View, Balcony'),
        ('Executive Suite', 'Luxury suite with living area and jacuzzi', 450.00, 4, 'WiFi, Smart TV, AC, Kitchenette, Jacuzzi, Room Service'),
        ('Standard Room', 'Comfortable room with all basic amenities', 120.00, 2, 'WiFi, TV, AC'),
        ('Family Room', 'Perfect for families, two bedrooms', 320.00, 6, 'WiFi, 2 TVs, AC, Kitchen, Connecting Rooms'),
        ('Presidential Suite', 'Ultimate luxury experience', 800.00, 2, 'WiFi, Multiple TVs, AC, Private Pool, Butler Service, Private Elevator')
      `);
      
      console.log('✅ Added 5 sample rooms');
    } else {
      console.log(`📊 Rooms already exist: ${roomCount[0].count} rooms found`);
    }
    
    // Check if users table is empty
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
    
    if (userCount[0].count === 0) {
      console.log('👤 Adding admin user...');
      
      // We'll add admin user later after installing bcrypt
      console.log('💡 Note: Admin user requires bcrypt. Install with: npm install bcryptjs');
    } else {
      console.log(`👥 Users already exist: ${userCount[0].count} users found`);
    }
    
    // ===== DISPLAY SUMMARY =====
    console.log('\n🎉 DATABASE SETUP COMPLETE!');
    console.log('=' .repeat(50));
    console.log('📊 DATABASE SUMMARY:');
    console.log('=' .repeat(50));
    
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`Total Tables: ${tables.length}`);
    
    for (const table of tables) {
      const tableName = table[`Tables_in_${dbName}`];
      const [count] = await connection.query(`SELECT COUNT(*) as count FROM ${tableName}`);
      console.log(`  ${tableName}: ${count[0].count} records`);
    }
    
    console.log('=' .repeat(50));
    console.log('✅ Setup complete! You can now run: npm run dev');
    
  } catch (error) {
    console.error('\n❌ SETUP ERROR:', error.message);
    console.log('\n💡 TROUBLESHOOTING:');
    console.log('1. Make sure XAMPP is running (Apache + MySQL)');
    console.log('2. Check .env.local file exists with correct values');
    console.log('3. Verify MySQL credentials in .env.local');
    
    if (error.code === 'ECONNREFUSED') {
      console.log('   → MySQL not running. Start it in XAMPP Control Panel');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('   → Wrong username/password in .env.local');
    }
    
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔒 MySQL connection closed');
    }
  }
}

// Run the setup
setupDatabase();