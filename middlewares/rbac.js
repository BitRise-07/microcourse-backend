exports.requireRole = (role) => (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: { code: "UNAUTH", message: "Not authenticated" } });
    }
    if (req.user.accountType !== role) {
      return res.status(403).json({ error: { code: "FORBIDDEN", message: `Requires ${role}` } });
    }
    next();
  } catch (err) {
    next(err);
  }
};
