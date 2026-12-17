import { env } from '@config/env';

/**
 * Users of the demo app. Only the usernames of the special demo accounts are listed here;
 * the password always comes from the environment (never hard-code secrets).
 */
export const users = {
  standard: { username: env.USERNAME, password: env.PASSWORD },
  lockedOut: { username: 'locked_out_user', password: env.PASSWORD },
  problem: { username: 'problem_user', password: env.PASSWORD },
  invalid: { username: 'not_a_user', password: 'wrong_password' },
} as const;

export type UserKey = keyof typeof users;
