// ============================================================
// Helper utilities — small, reusable pure functions.
// ============================================================

/**
 * Exclude specific keys from an object (e.g. strip password).
 * @param {object} obj  - Source object.
 * @param {string[]} keys - Keys to exclude.
 * @returns {object}
 */
const excludeFields = (obj, keys) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([key]) => !keys.includes(key))
  );
};

/**
 * Build pagination metadata.
 * @param {number} total - Total record count.
 * @param {number} page  - Current page.
 * @param {number} limit - Records per page.
 * @returns {object}
 */
const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

module.exports = { excludeFields, buildPaginationMeta };
