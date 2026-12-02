const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../../schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Tables created');
  } catch (err) {
    console.error('Failed to create tables:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
