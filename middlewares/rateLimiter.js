const { LRUCache } = require('lru-cache');

const store = new LRUCache({
  max: 10000,
  ttl: 60 * 1000, 
});

const RATE_LIMIT = 60; 

module.exports = (req, res, next) => {
  try {
    const key = req.user?.id || req.ip || `anon:${req.ip}`;
    const entry = store.get(key) || { count: 0, ts: Date.now() };
    entry.count += 1;
    store.set(key, entry);

    if (entry.count > RATE_LIMIT) {
      return res.status(429).json({
        error: { code: "RATE_LIMIT", message: "Too many requests" },
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};
