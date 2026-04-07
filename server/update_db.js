require('dotenv').config();
const pool = require('./db');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  try {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    
    // Check if admin exists
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', ['admin@canteen.com']);
    if (existing.rows.length === 0) {
      await pool.query(
        `INSERT INTO users (first_name, last_name, email, password_hash, role, status)
         VALUES ($1, $2, $3, $4, 'admin', 'accepted')`,
        ['Super', 'Admin', 'admin@canteen.com', hash]
      );
      console.log('Admin user created: admin@canteen.com / admin123');
    } else {
      await pool.query(
        `UPDATE users SET role = 'admin', status = 'accepted' WHERE email = $1`,
        ['admin@canteen.com']
      );
      console.log('Admin user updated');
    }
  } catch (e) {
    console.error(e);
  } finally {
    pool.end();
  }
}

createAdmin();
