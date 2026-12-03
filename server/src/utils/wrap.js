// Express 4 does not forward rejected promises from async handlers.
export const wrap =
  (fn) =>
  (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);
