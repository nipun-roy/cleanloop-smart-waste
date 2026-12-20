import { ApiError } from "./errorHandler.js";

export function validate(schema, target = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const firstIssue = result.error.issues?.[0];
      const message = firstIssue
        ? `${firstIssue.path.join(".") || target}: ${firstIssue.message}`
        : "Validation failed";
      return next(new ApiError(400, message));
    }
    req[target] = result.data;
    next();
  };
}
