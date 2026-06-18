import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import { buildApp } from '../app.js';

describe('case routes', async () => {
  const app = await buildApp();

  after(async () => {
    await app.close();
  });

  it('GET /api/admin/cases returns 401 without session', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/cases',
    });

    assert.equal(response.statusCode, 401);
    assert.equal(response.json().code, 'UNAUTHORIZED');
  });

  it('GET /api/cases returns published list', async (t) => {
    if (!process.env.DATABASE_URL) {
      t.skip('DATABASE_URL not set');
      return;
    }

    const response = await app.inject({
      method: 'GET',
      url: '/api/cases',
    });

    if (response.statusCode === 503) {
      t.skip('database unavailable');
      return;
    }

    assert.equal(response.statusCode, 200);
    const body = response.json();
    assert.ok(Array.isArray(body.items));
    for (const item of body.items) {
      assert.equal(item.kind, 'case');
      assert.equal(item.status, 'published');
      assert.ok(typeof item.heroTitle === 'string');
      assert.ok(Array.isArray(item.businessStats));
    }
  });
});
