export const APP_NAME = 'FitUp';

export type PageMetadata = {
  title: string;
  description?: string;
};

export const PAGE_METADATA = {
  DASHBOARD: {
    title: 'Dashboard',
    description: 'Your training progress, workouts, and quests at a glance.',
  },
  STATISTIC: {
    title: 'Statistic',
    description: 'Track your body metrics over time',
  },
  NOTIFICATIONS: {
    title: 'Notifications',
    description: 'Stay up to date with your quests and workouts',
  },

  PROFILE: {
    title: 'Profile',
    description: 'Your account information',
  },
  PROFILE_EDIT: {
    title: 'Edit Profile',
  },

  SUPPORT: {
    title: 'Support',
    description: 'Your support tickets and their status',
  },
  SUPPORT_TICKETS: {
    title: 'Support Tickets',
    description: 'All support tickets submitted by users',
  },
  SUPPORT_CREATE: {
    title: 'Open Ticket',
  },
  SUPPORT_TICKET: {
    title: 'Support Ticket',
  },

  CHARACTER: {
    title: 'Character',
    description: 'Manage your character details and progression',
  },
  CHARACTER_EDIT: {
    title: 'Edit Character',
    description: 'Customize your character',
  },
  CHARACTER_CATS: {
    title: 'Cats',
    description: 'Manage cats and their details',
  },
  CHARACTER_ACCESSORIES: {
    title: 'Accessories',
    description: 'Manage accessories and their details',
  },
  CHARACTER_LEVELS: {
    title: 'Levels',
    description: 'Character levels and XP requirements',
  },

  EXERCISES: {
    title: 'Exercises',
    description: 'Explore exercises with detailed guides and variations',
  },
  EXERCISE: {
    title: 'Exercise',
  },
  EXERCISE_CREATE: {
    title: 'Add Exercise',
  },
  EXERCISE_EDIT: {
    title: 'Edit Exercise',
  },
  EQUIPMENTS: {
    title: 'Equipments',
    description: 'Manage exercise equipment',
  },
  EXERCISE_TYPES: {
    title: 'Exercise Types',
    description: 'Manage exercise types and categories',
  },
  MUSCLE_GROUPS: {
    title: 'Muscle Groups',
    description: 'Manage muscle groups',
  },

  WORKOUTS: {
    title: 'Workouts',
    description: 'Explore workout plans designed to help you reach your goals',
  },
  WORKOUT: {
    title: 'Workout',
  },
  WORKOUT_CREATE: {
    title: 'Add Workout Plan',
  },
  WORKOUT_EDIT: {
    title: 'Edit Workout Plan',
  },
  WORKOUT_START: {
    title: 'Workout session',
  },
  WORKOUT_CURRENT: {
    title: 'Workout session',
  },
  WORKOUT_HISTORIES: {
    title: 'Workout history',
  },
  WORKOUT_HISTORY: {
    title: 'Workout session',
  },

  CAMPAIGNS: {
    title: 'Campaign',
    description: 'Explore the map and send your character on expeditions',
  },

  QUESTS: {
    title: 'Quests',
    description: 'Complete daily and weekly challenges to earn XP',
  },
  QUESTS_LIST: {
    title: 'Quests List',
    description: 'Explore all available quests',
  },
  QUEST: {
    title: 'Quest',
  },
  QUEST_CREATE: {
    title: 'Add Quest',
  },
  QUEST_EDIT: {
    title: 'Edit Quest',
  },
  QUEST_SLOTS: {
    title: 'Quest Slots',
    description: 'Manage quest slots',
  },

  WHEEL: {
    title: 'Wheel of Fortune',
    description: 'Spin the wheel and claim your rewards',
  },
  WHEEL_SEGMENTS: {
    title: 'Wheel Segments',
    description: 'Manage wheel segments, their weights and rewards',
  },

  COINS: {
    title: 'Coins',
    description: 'View your balance and transaction history',
  },
  COIN_PACKS: {
    title: 'Coin Packs',
    description: 'Choose a coin pack to purchase',
  },
  PAYMENTS: {
    title: 'Payments',
    description: 'Your coin pack purchases and their status',
  },
  COIN_USERS: {
    title: 'Users',
    description: 'All users and their coin balances',
  },

  PAYMENT: {
    title: 'Payment',
    description: 'Payment details',
  },

  PAYMENT_RESULT: {
    title: 'Payment Result',
    description: 'Payment result',
  },

  LOGIN: {
    title: 'Login',
  },
  REGISTER: {
    title: 'Register',
  },
  FORGOT_PASSWORD: {
    title: 'Forgot password',
  },
  RESET_PASSWORD: {
    title: 'Reset password',
  },
  CHECK_EMAIL: {
    title: 'Check your email',
  },
  AUTH_ERROR: {
    title: 'Auth error',
  },

  ONBOARDING: {
    title: 'Onboarding',
  },
} as const satisfies Record<string, PageMetadata>;
