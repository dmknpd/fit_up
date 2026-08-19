export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  CHECK_EMAIL: '/check-email',
  FORGOT_PASSWORD: '/forgot-password',
  AUTH_CALLBACK: '/auth-callback',
  RESET_PASSWORD: '/reset-password',
  AUTH_ERROR: '/auth-error',
  HOME: '/dashboard',
  ONBOARDING: '/onboarding',
  STATISTIC: '/statistic',
  EXERCISES: '/exercises',
  EQUIPMENT: '/exercises/equipment',
  EXERCISE_TYPES: '/exercises/types',
  MUSCLE_GROUPS: '/exercises/muscle-groups',
} as const;

export const GUEST_ONLY = [
  ROUTES.LANDING,
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.CHECK_EMAIL,
  ROUTES.FORGOT_PASSWORD,
] as readonly string[];

export const PUBLIC = [
  ROUTES.AUTH_CALLBACK,
  ROUTES.RESET_PASSWORD,
  ROUTES.AUTH_ERROR,
] as readonly string[];
