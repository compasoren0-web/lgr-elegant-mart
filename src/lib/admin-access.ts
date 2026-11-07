export function canAccessAdmin(roles: readonly string[]): boolean {
  return roles.includes("owner") || roles.includes("admin");
}