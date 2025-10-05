exports.paginate = async (query, limit = 10, offset = 0) => {
  const totalItems = await query.clone().countDocuments();
  const items = await query.skip(offset).limit(limit);
  const next_offset = offset + items.length < totalItems ? offset + items.length : null;
  return { items, next_offset, total: totalItems };
};
