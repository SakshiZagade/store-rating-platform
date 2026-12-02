const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sortClause } = require('../utils/query');

const RATER_SORT = {
  name: 'u.name',
  email: 'u.email',
  rating: 'r.rating',
  ratedAt: 'r.updated_at',
};

exports.getDashboard = asyncHandler(async (req, res) => {
  const storeResult = await pool.query(
    'SELECT id, name, email, address FROM stores WHERE owner_id = $1',
    [req.user.id]
  );
  const store = storeResult.rows[0];

  if (!store) {
    return res.json({ store: null, averageRating: null, totalRatings: 0, raters: [] });
  }

  const summary = await pool.query(
    `SELECT ROUND(AVG(rating), 1)::float AS "averageRating", COUNT(*)::int AS "totalRatings"
       FROM ratings WHERE store_id = $1`,
    [store.id]
  );

  const { sortBy, order } = req.query;
  const raters = await pool.query(
    `SELECT u.id, u.name, u.email, r.rating, r.updated_at AS "ratedAt"
       FROM ratings r
       JOIN users u ON u.id = r.user_id
      WHERE r.store_id = $1
      ${sortClause(sortBy, order, RATER_SORT, 'name')}`,
    [store.id]
  );

  res.json({
    store,
    averageRating: summary.rows[0].averageRating,
    totalRatings: summary.rows[0].totalRatings,
    raters: raters.rows,
  });
});
