export const ROUTES = {
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  CHECK_EMAIL: '/check-email',
  FORGOT_PASSWORD: '/forgot-password',
  AUTH_CALLBACK: '/auth/callback',
  AUTH_ERROR: '/auth/error',
  RESET_PASSWORD: '/reset-password',
  HOME: '/dashboard',
  ONBOARDING: '/onboarding',
  STATISTIC: '/statistic',

  PROFILE: '/profile',
  PROFILE_EDIT: '/profile/edit',

  NOTIFICATIONS: '/notifications',

  EXERCISES: '/exercises',
  EXERCISE: (slug: string) => `/exercises/${slug}`,
  EXERCISE_CREATE: '/exercises/create',
  EXERCISE_EDIT: (slug: string) => `/exercises/${slug}/edit`,

  EQUIPMENTS: '/exercises/equipments',
  EXERCISE_TYPES: '/exercises/types',
  MUSCLE_GROUPS: '/exercises/muscle-groups',

  WORKOUTS: '/workouts',
  WORKOUT: (slug: string) => `/workouts/${slug}`,
  WORKOUT_CREATE: '/workouts/create',
  WORKOUT_EDIT: (slug: string) => `/workouts/${slug}/edit`,
  WORKOUT_START: (slug: string) => `/workouts/${slug}/start`,
  WORKOUT_CURRENT: '/workouts/sessions/current',

  WORKOUT_HISTORIES: '/workouts/sessions/history',
  WORKOUT_HISTORY: (sessionId: string) =>
    `/workouts/sessions/history/${sessionId}`,

  CHARACTER: '/character',
  CHARACTER_UPDATE: '/character/update',
  CHARACTER_CATS: '/character/cats',
  CHARACTER_ACCESSORIES: '/character/accessories',
  CHARACTER_LEVELS: '/character/levels',

  CAMPAIGN: '/campaign',
  CAMPAIGN_LOCATION: (locationId: string) =>
    `/campaign?location=${encodeURIComponent(locationId)}`,

  QUESTS: '/quests',
  QUESTS_LIST: '/quests/list',
  QUEST: (slug: string) => `/quests/list/${slug}`,
  QUESTS_CREATE: '/quests/list/create',
  QUESTS_EDIT: (slug: string) => `/quests/list/${slug}/edit`,
  QUEST_SLOTS: '/quests/slots',

  WHEEL: '/wheel',
  WHEEL_SEGMENTS: '/wheel/segments',

  COINS: '/coins',
  COIN_PACKS: '/coins/packs',
  PAYMENTS: '/coins/payments',
  PAYMENT: (id: string) => `/coins/payments/${id}`,
  COIN_USERS: '/coins/users',

  PAYMENT_RESULT: '/payment/result',

  NOT_FOUND: '/404',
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
  ROUTES.AUTH_ERROR,
] as readonly string[];

export const RECOVERY_ACCESSIBLE = [
  ...GUEST_ONLY,
  ROUTES.RESET_PASSWORD,
] as readonly string[];

export const ADMIN_ONLY = [
  ROUTES.EQUIPMENTS,
  ROUTES.EXERCISE_TYPES,
  ROUTES.MUSCLE_GROUPS,
  ROUTES.EXERCISE_CREATE,
  ROUTES.WORKOUT_CREATE,
  ROUTES.QUESTS_CREATE,
  ROUTES.QUEST_SLOTS,
  ROUTES.COIN_USERS,
  ROUTES.WHEEL_SEGMENTS,
] as readonly string[];

export function isAdminOnlyRoute(pathname: string) {
  return (
    ADMIN_ONLY.includes(pathname) ||
    /^\/workouts\/[^/]+\/edit$/.test(pathname) ||
    /^\/exercises\/[^/]+\/edit$/.test(pathname) ||
    /^\/quests\/list\/[^/]+\/edit$/.test(pathname)
  );
}
