import type { User } from './user.entity';

export function publicUser(user: User): Omit<User, 'password'> {
  const safe: Partial<User> = { ...user };
  delete safe.password;
  return safe as Omit<User, 'password'>;
}
