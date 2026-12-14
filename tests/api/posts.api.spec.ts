import { expect, test } from '@playwright/test';

/**
 * API tests against JSONPlaceholder (https://jsonplaceholder.typicode.com),
 * a free fake REST API. Writes are simulated: the server echoes the response
 * but does not persist data, which is exactly what we assert on.
 */
test.describe('Posts API - positive', { tag: '@positive' }, () => {
  test('GET /posts returns a list of posts', async ({ request }) => {
    const response = await request.get('/posts');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const posts = await response.json();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts).toHaveLength(100);
  });

  test('GET /posts/1 returns the expected schema', async ({ request }) => {
    const response = await request.get('/posts/1');
    expect(response.ok()).toBeTruthy();

    expect(await response.json()).toMatchObject({
      id: 1,
      userId: expect.any(Number),
      title: expect.any(String),
      body: expect.any(String),
    });
  });

  test('GET /posts?userId=1 filters by user', async ({ request }) => {
    const response = await request.get('/posts', { params: { userId: 1 } });
    expect(response.status()).toBe(200);

    const posts: Array<{ userId: number }> = await response.json();
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.userId === 1)).toBe(true);
  });

  test('POST /posts creates a post', async ({ request }) => {
    const payload = { title: 'Automation rocks', body: 'Created by Playwright', userId: 7 };
    const response = await request.post('/posts', { data: payload });

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ ...payload, id: 101 });
  });

  test('PUT /posts/1 replaces a post', async ({ request }) => {
    const payload = { id: 1, title: 'Updated title', body: 'Updated body', userId: 1 };
    const response = await request.put('/posts/1', { data: payload });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(payload);
  });

  test('PATCH /posts/1 updates only the given field', async ({ request }) => {
    const response = await request.patch('/posts/1', { data: { title: 'Patched title' } });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id: 1, title: 'Patched title' });
  });

  test('DELETE /posts/1 succeeds', async ({ request }) => {
    const response = await request.delete('/posts/1');
    expect(response.status()).toBe(200);
  });
});

test.describe('Posts API - negative', { tag: '@negative' }, () => {
  test('GET /posts/9999 returns 404 for a missing post', async ({ request }) => {
    const response = await request.get('/posts/9999');
    expect(response.status()).toBe(404);
  });

  test('GET /posts/0 returns 404', async ({ request }) => {
    const response = await request.get('/posts/0');
    expect(response.status()).toBe(404);
  });

  test('GET /posts/abc returns 404 for a non-numeric id', async ({ request }) => {
    const response = await request.get('/posts/abc');
    expect(response.status()).toBe(404);
  });

  test('GET /invalid-endpoint returns 404', async ({ request }) => {
    const response = await request.get('/invalid-endpoint');
    expect(response.status()).toBe(404);
  });

  test('GET /posts?userId=9999 returns an empty list', async ({ request }) => {
    const response = await request.get('/posts', { params: { userId: 9999 } });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});
