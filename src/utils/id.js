export function generateId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}
