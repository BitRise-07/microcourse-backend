module.exports = (err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const code = err.code || "INTERNAL_SERVER_ERROR";
  const field = err.field;
  const message = err.message || "Something went wrong";

  const payload = { error: { code, message } };
  if (field) payload.error.field = field;

  res.status(status).json(payload);
};
