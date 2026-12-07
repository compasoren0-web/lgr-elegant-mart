export function createHttpError(message: string, statusCode: 400 | 401 | 403 | 500) {
  return Object.assign(new Error(message), { statusCode });
}
