const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

// Builds a WHERE clause from a list of { column, value, exact } filters.
// Empty values are skipped, text filters use a case-insensitive "contains" match.
exports.buildWhere = (conditions) => {
  const parts = [];
  const values = [];

  conditions.forEach(({ column, value, exact }) => {
    if (value === undefined || value === null) return;
    const text = String(value).trim();
    if (!text) return;

    if (exact) {
      values.push(text);
      parts.push(`${column} = $${values.length}`);
    } else {
      values.push(`%${escapeLike(text)}%`);
      parts.push(`${column} ILIKE $${values.length}`);
    }
  });

  return { where: parts.length ? `WHERE ${parts.join(' AND ')}` : '', values };
};

// Only whitelisted columns can be used for sorting, so user input never reaches the SQL text.
exports.sortClause = (sortBy, order, allowed, defaultKey) => {
  const column = allowed[sortBy] || allowed[defaultKey];
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${column} ${direction} NULLS LAST`;
};
