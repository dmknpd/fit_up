export const ROUTES = {
  GUEST_ONLY: ['/', '/login', '/register', '/check-email'] as readonly string[],
  PUBLIC: ['/confirm', '/auth-error'] as readonly string[],
  HOME: '/dashboard',
  LANDING: '/',
  LOGIN: '/login',
  CHECK_EMAIL: '/check-email',
  AUTH_ERROR: '/auth-error',
};
