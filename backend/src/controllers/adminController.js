const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { buildWhere, sortClause } = require('../utils/query');

const USER_COLUMNS = `
  u.id, u.name, u.email, u.address, u.role,
  (SELECT ROUND(AVG(r.rating), 1)::float
     FROM ratings r JOIN stores s ON s.id = r.store_id
    WHERE s.owner_id = u.id) AS rating`;

const USER_SORT = {
  name: 'u.name',
  email: 'u.email',
  address: 'u.address',
  role: 'u.role',
  rating: 'rating',
};

const STORE_SORT = {
  name: 's.name',
  email: 's.email',
  address: 's.address',
  rating: 'rating',
};

exports.getStats = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT (SELECT COUNT(*) FROM users)::int   AS "totalUsers",
            (SELECT COUNT(*) FROM stores)::int  AS "totalStores",
            (SELECT COUNT(*) FROM ratings)::int AS "totalRatings"`
  );
  res.json(rows[0]);
});

exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, address, password, role } = req.body;

  const existing = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, address, role`,
    [name, email, passwordHash, address, role]
  );

  res.status(201).json({ message: 'User created successfully', user: rows[0] });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { name, email, address, role, sortBy, order } = req.query;

  const { where, values } = buildWhere([
    { column: 'u.name', value: name },
    { column: 'u.email', value: email },
    { column: 'u.address', value: address },
    { column: 'u.role', value: role, exact: true },
  ]);

  const { rows } = await pool.query(
    `SELECT ${USER_COLUMNS} FROM users u ${where} ${sortClause(sortBy, order, USER_SORT, 'name')}`,
    values
  );
  res.json(rows);
});

exports.getUser = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(`SELECT ${USER_COLUMNS} FROM users u WHERE u.id = $1`, [
    req.params.id,
  ]);

  if (!rows[0]) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json(rows[0]);
});

exports.createStore = asyncHandler(async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  const emailTaken = await pool.query('SELECT 1 FROM stores WHERE email = $1', [email]);
  if (emailTaken.rowCount > 0) {
    return res.status(409).json({ message: 'A store with this email already exists' });
  }

  let owner = null;
  if (ownerId) {
    const ownerResult = await pool.query('SELECT id, role FROM users WHERE id = $1', [ownerId]);
    if (!ownerResult.rows[0] || ownerResult.rows[0].role !== 'owner') {
      return res.status(400).json({ message: 'Selected user is not a store owner' });
    }
    const alreadyOwns = await pool.query('SELECT 1 FROM stores WHERE owner_id = $1', [ownerId]);
    if (alreadyOwns.rowCount > 0) {
      return res.status(409).json({ message: 'This owner already has a store assigned' });
    }
    owner = ownerId;
  }

  const { rows } = await pool.query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, address, owner_id AS "ownerId"`,
    [name, email, address, owner]
  );

  res.status(201).json({ message: 'Store created successfully', store: rows[0] });
});

exports.listStores = asyncHandler(async (req, res) => {
  const { name, email, address, sortBy, order } = req.query;

  const { where, values } = buildWhere([
    { column: 's.name', value: name },
    { column: 's.email', value: email },
    { column: 's.address', value: address },
  ]);

  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.email, s.address,
            ROUND(AVG(r.rating), 1)::float AS rating,
            COUNT(r.id)::int AS "ratingCount"
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
      GROUP BY s.id
      ${sortClause(sortBy, order, STORE_SORT, 'name')}`,
    values
  );
  res.json(rows);
});
