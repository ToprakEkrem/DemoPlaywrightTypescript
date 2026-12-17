import { test, expect } from '@fixtures/index';
import { createPost } from '@helpers/dataFactory';

/**
 * API tests run in the "api" project: no browser, only the `request` fixture.
 * Demo API: jsonplaceholder (fakes writes, so created data is not persisted).
 */
test.describe('Posts API', () => {
  test('lists posts', { tag: '@smoke' }, async ({ postsApi }) => {
    const posts = await postsApi.list();

    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0]).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        userId: expect.any(Number),
        title: expect.any(String),
        body: expect.any(String),
      }),
    );
  });

  test('gets a single post', { tag: '@regression' }, async ({ postsApi }) => {
    const post = await postsApi.getById(1);
    expect(post.id).toBe(1);
  });

  test('filters posts by user', { tag: '@regression' }, async ({ postsApi }) => {
    const posts = await postsApi.listByUser(3);

    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.userId === 3)).toBe(true);
  });

  test('creates a post', { tag: '@regression' }, async ({ postsApi }) => {
    const newPost = createPost();

    const created = await postsApi.create(newPost);

    expect(created).toMatchObject(newPost);
    expect(created.id).toEqual(expect.any(Number));
  });

  test('returns 404 for an unknown post', { tag: '@regression' }, async ({ request }) => {
    const response = await request.get('/posts/999999');
    expect(response.status()).toBe(404);
  });
});
