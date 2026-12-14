import { expect, test } from '@playwright/test';

test.describe('Users, comments and todos API - positive', { tag: '@positive' }, () => {
  test('GET /users/1 returns a user with a valid email', async ({ request }) => {
    const response = await request.get('/users/1');
    expect(response.status()).toBe(200);

    const user = await response.json();
    expect(user.id).toBe(1);
    expect(user.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    expect(user.address).toHaveProperty('city');
  });

  test("GET /users/1/posts returns that user's posts", async ({ request }) => {
    const response = await request.get('/users/1/posts');
    expect(response.status()).toBe(200);

    const posts: Array<{ userId: number }> = await response.json();
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.userId === 1)).toBe(true);
  });

  test('GET /posts/1/comments returns comments for that post', async ({ request }) => {
    const response = await request.get('/posts/1/comments');
    expect(response.status()).toBe(200);

    const comments: Array<{ postId: number; email: string }> = await response.json();
    expect(comments.length).toBeGreaterThan(0);
    expect(comments.every((c) => c.postId === 1)).toBe(true);
    expect(comments.every((c) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email))).toBe(true);
  });

  test('GET /comments?postId=1 filters comments', async ({ request }) => {
    const response = await request.get('/comments', { params: { postId: 1 } });
    expect(response.status()).toBe(200);

    const comments: Array<{ postId: number }> = await response.json();
    expect(comments.every((c) => c.postId === 1)).toBe(true);
  });

  test('GET /todos/1 returns the expected schema', async ({ request }) => {
    const response = await request.get('/todos/1');
    expect(response.status()).toBe(200);

    expect(await response.json()).toMatchObject({
      id: 1,
      userId: expect.any(Number),
      title: expect.any(String),
      completed: expect.any(Boolean),
    });
  });
});

test.describe('Users, comments and todos API - negative', { tag: '@negative' }, () => {
  test('GET /users/9999 returns 404', async ({ request }) => {
    const response = await request.get('/users/9999');
    expect(response.status()).toBe(404);
  });

  test('GET /todos/9999 returns 404', async ({ request }) => {
    const response = await request.get('/todos/9999');
    expect(response.status()).toBe(404);
  });

  test('GET /comments?postId=9999 returns an empty list', async ({ request }) => {
    const response = await request.get('/comments', { params: { postId: 9999 } });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});
