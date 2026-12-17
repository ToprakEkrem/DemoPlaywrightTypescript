import { faker } from '@faker-js/faker';

/**
 * Test data factories. Generate fresh, unique data per test instead of hard-coding it,
 * so tests can run in parallel without colliding. Pass overrides for the fields a test cares about.
 */
export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
  email: string;
}

export function createCustomer(overrides: Partial<Customer> = {}): Customer {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  return {
    firstName,
    lastName,
    postalCode: faker.location.zipCode(),
    email: faker.internet.email({ firstName, lastName, provider: 'example.com' }).toLowerCase(),
    ...overrides,
  };
}

export type NewPost = {
  title: string;
  body: string;
  userId: number;
};

export function createPost(overrides: Partial<NewPost> = {}): NewPost {
  return {
    title: faker.lorem.sentence(),
    body: faker.lorem.paragraph(),
    userId: faker.number.int({ min: 1, max: 10 }),
    ...overrides,
  };
}

/** Unique id for names that must not collide between parallel runs, e.g. "auto-1734464512345-ab12". */
export function uniqueId(prefix = 'auto'): string {
  return `${prefix}-${Date.now()}-${faker.string.alphanumeric(4).toLowerCase()}`;
}
