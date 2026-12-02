const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const users = [
  {
    name: 'System Administrator Account',
    email: 'admin@storerating.com',
    password: 'Admin@1234',
    address: 'Head Office, Pune, Maharashtra',
    role: 'admin',
  },
  {
    name: 'Store Owner Demonstration',
    email: 'owner@storerating.com',
    password: 'Owner@1234',
    address: 'Baner Road, Pune, Maharashtra',
    role: 'owner',
  },
  {
    name: 'Normal Demo User Account',
    email: 'user@storerating.com',
    password: 'User@1234',
    address: 'Pimpri, Pune, Maharashtra',
    role: 'user',
  },
];

(async () => {
  try {
    for (const u of users) {
      const hash = await bcrypt.hash(u.password, 10);
      await pool.query(
        `INSERT INTO users (name, email, password_hash, address, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email) DO NOTHING`,
        [u.name, u.email, hash, u.address, u.role]
      );
    }

    const owner = await pool.query('SELECT id FROM users WHERE email = $1', ['owner@storerating.com']);
    await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      ['Sunrise General Store Pune', 'sunrise@store.com', 'Baner Road, Pune, Maharashtra', owner.rows[0].id]
    );

    console.log('Seed data inserted');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
