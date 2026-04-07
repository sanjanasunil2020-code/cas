const pool = require('./db');

async function run() {
  try {
    await pool.query('ALTER TABLE canteens DROP CONSTRAINT IF EXISTS canteens_status_check');
    await pool.query("ALTER TABLE canteens ALTER COLUMN status SET DEFAULT 'pending'");
    console.log('Migration successful');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit();
  }
}

run();
