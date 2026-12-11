export function getRoleHomePath(role) {
  if (role === 'admin') return '/admin';
  if (role === 'officer') return '/officer';
  return '/citizen';
}
