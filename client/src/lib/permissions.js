export const rolePermissions = {
  Admin: ['dashboard', 'devices', 'tickets', 'onboarding', 'employees', 'learning'],
  IT: ['dashboard', 'devices', 'tickets', 'learning', 'employees'],
  HR: ['dashboard', 'onboarding', 'employees', 'learning', 'deboarding'],
  Employee: ['dashboard', 'learning', 'tickets', 'employees']
}

export function canAccess(role, page) {
  return rolePermissions[role]?.includes(page)
}
