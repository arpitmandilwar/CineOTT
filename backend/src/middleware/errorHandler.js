export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  let { status = 500, message, errors } = err;

  if (err.type === "entity.parse.failed") message = "Invalid JSON in request body";
  if (err.name === "CastError") [status, message] = [400, "Invalid ID"];
  if (err.name === "ValidationError") [status, message] = [400, "Validation failed"];
  if (err.code === 11000) [status, message] = [409, "That slug already exists. Please save again."];

  if (status >= 500) {
    console.error(err);
    message = "Something went wrong on the server";
  }
  res.status(status).json({ success: false, message, ...(errors && status === 400 && { errors }) });
}