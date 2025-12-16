// setup-database.js
console.log('Starting database setup...');
require('dotenv').config({ path: '.env.local' });
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_NAME:', process.env.DB_NAME);