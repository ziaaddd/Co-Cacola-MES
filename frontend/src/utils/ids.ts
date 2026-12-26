export function isObjectId(value: string | null): value is string {
  return value !== null && /^[\da-f]{24}$/i.test(value);
}
