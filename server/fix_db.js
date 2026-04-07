require('dotenv').config();
const pool = require('./db');

async function fixConstraint() {
  try {
    // Drop all constraints that might be checking the status field
    // Usually the constraint name is orders_status_check
    await pool.query('ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;');
    await pool.query('ALTER TABLE canteens DROP CONSTRAINT IF EXISTS canteens_status_check;');
    
    // Add the correct constraint
    await pool.query("ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled', 'out_for_delivery'));");
    
    console.log('Successfully updated constraints on orders table');
  } catch (err) {
    console.log('Error dropping constraint via name, attempting fallback...');
    try {
        // Query to find the constraint name dynamically
        const result = await pool.query(`
            SELECT conname
            FROM pg_constraint
            WHERE conrelid = 'orders'::regclass AND contype = 'c';
        `);
        for (let row of result.rows) {
            await pool.query(`ALTER TABLE orders DROP CONSTRAINT IF EXISTS ${row.conname};`);
        }
        await pool.query("ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled', 'out_for_delivery'));");
        console.log('Successfully fixed constraints via dynamic lookup');
    } catch (e) {
        console.error('Final failure', e.message);
    }
  } finally {
    pool.end();
  }
}

fixConstraint();
