


module.exports = (req, res, next) => {
  try {
    if (!["POST", "PUT"].includes(req.method)) return next();

    const key = req.headers["idempotency-key"];
    if (!key) return next();

    const cached = store.get(key);
    if (cached) {
      res.status(cached.status).json(cached.body);
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      store.set(key, { status: res.statusCode, body });
      return originalJson(body);
    };

    next();
  } catch (err) {
    next(err);
  }
};
