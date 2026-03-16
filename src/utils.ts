export function ensure<T>(value: T | null | undefined, message = "Missing value"): T {
  if (value === undefined || value === null) throw new Error(message);
  return value;
}
