const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { buildWhere, sortClause } = require('../utils/query');

const STORE_SORT = {
  name: 's.name',
  address: 's.address',
  overallRating: '"overallRating"',
};

exports.listStores = asyncHandler(async (req, res) => {
  const { name, address, sortBy, order } = req.query;

  const { where, values } = buildWhere([
    { column: 's.name', value: name },
    { column: 's.address', value: address },
  ]);

  // the logged-in user's id goes in last so the filter placeholders keep their numbers
  values.push(req.user.id);
  const userParam = `$${values.length}`;

  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.address,
            ROUND(AVG(r.rating), 1)::float AS "overallRating",
            COUNT(r.id)::int AS "ratingCount",
            MAX(CASE WHEN r.user_id = ${userParam} THEN r.rating END) AS "myRating"
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
      GROUP BY s.id
      ${sortClause(sortBy, order, STORE_SORT, 'name')}`,
    values
  );
  res.json(rows);
});

exports.submitRating = asyncHandler(async (req, res) => {
  const storeId = Number(req.params.id);
  const rating = Number(req.body.rating);

  const store = await pool.query('SELECT 1 FROM stores WHERE id = $1', [storeId]);
  if (store.rowCount === 0) {
    return res.status(404).json({ message: 'Store not found' });
  }

  const { rows } = await pool.query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, store_id)
     DO UPDATE SET rating = EXCLUDED.rating, updated_at = NOW()
     RETURNING store_id AS "storeId", rating`,
    [req.user.id, storeId, rating]
  );

  res.json({ message: 'Rating saved', rating: rows[0] });
});
