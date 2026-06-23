import type { IncomingHttpHeaders } from 'node:http';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { ADMIN_EMAIL, readSeedAdminPasswordForTests } from '../test/admin-credentials.js';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';

const ADMIN_PASSWORD = readSeedAdminPasswordForTests();
const TEST_SLUG = 'integration-test-event';

function extractSessionCookie(headers: IncomingHttpHeaders): string {
  const setCookie = headers['set-cookie'];
  const cookies = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
  const sessionCookie = cookies.find((value) => value.startsWith('better-auth.session_token='));
  assert.ok(sessionCookie, 'expected session cookie from sign-in');
  return sessionCookie.split(';')[0] ?? '';
}

async function signInAsAdmin(app: Awaited<ReturnType<typeof buildApp>>): Promise<string> {
  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/sign-in/email',
    payload: {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    },
  });

  if (response.statusCode !== 200) {
    throw new Error(`sign-in failed: ${response.statusCode} ${response.body}`);
  }

  return extractSessionCookie(response.headers);
}

describe('event routes', async () => {
  const app = await buildApp();
  let createdEventId: string | null = null;

  before(async () => {
    if (!process.env.DATABASE_URL) {
      return;
    }
    await prisma.eventItem.deleteMany({ where: { slug: TEST_SLUG } });
  });

  after(async () => {
    if (process.env.DATABASE_URL && createdEventId) {
      await prisma.eventItem.deleteMany({ where: { id: createdEventId } }).catch(() => {});
    }
    await prisma.eventItem.deleteMany({ where: { slug: TEST_SLUG } }).catch(() => {});
    await app.close();
  });

  it('GET /api/admin/events returns 401 without session', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/events',
    });

    assert.equal(response.statusCode, 401);
    assert.equal(response.json().code, 'UNAUTHORIZED');
  });

  it('GET /api/events returns published list', async (t) => {
    if (!process.env.DATABASE_URL) {
      t.skip('DATABASE_URL not set');
      return;
    }

    const response = await app.inject({
      method: 'GET',
      url: '/api/events',
    });

    if (response.statusCode === 503) {
      t.skip('database unavailable');
      return;
    }

    assert.equal(response.statusCode, 200);
    const body = response.json();
    assert.ok(Array.isArray(body.items));
    for (const item of body.items) {
      assert.equal(item.kind, 'event');
      assert.equal(item.status, 'published');
      assert.ok(typeof item.eventTitle === 'string');
      assert.ok(['online', 'offline', 'hybrid'].includes(item.format));
    }
  });

  it('admin CRUD: create, read, update, delete event in DB', async (t) => {
    if (!process.env.DATABASE_URL) {
      t.skip('DATABASE_URL not set');
      return;
    }

    let sessionCookie: string;
    try {
      sessionCookie = await signInAsAdmin(app);
    } catch {
      t.skip('admin sign-in unavailable (run seed first)');
      return;
    }

    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/admin/events',
      headers: { cookie: sessionCookie },
      payload: {
        title: 'Integration test event',
        slug: TEST_SLUG,
        status: 'draft',
        format: 'online',
        date: '2026-12-01',
        eventTitle: 'Test event title',
        location: 'Онлайн',
        paragraphs: ['First paragraph'],
      },
    });

    if (createResponse.statusCode === 503) {
      t.skip('database unavailable');
      return;
    }

    assert.equal(createResponse.statusCode, 201, createResponse.body);
    const created = createResponse.json();
    assert.equal(created.kind, 'event');
    assert.equal(created.slug, TEST_SLUG);
    assert.equal(created.status, 'draft');
    createdEventId = created.id;

    const getAdminResponse = await app.inject({
      method: 'GET',
      url: `/api/admin/events/${created.id}`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(getAdminResponse.statusCode, 200);
    assert.equal(getAdminResponse.json().eventTitle, 'Test event title');

    const publicDraftResponse = await app.inject({
      method: 'GET',
      url: `/api/events/${TEST_SLUG}`,
    });
    assert.equal(publicDraftResponse.statusCode, 404);

    const updateResponse = await app.inject({
      method: 'PUT',
      url: `/api/admin/events/${created.id}`,
      headers: { cookie: sessionCookie },
      payload: {
        status: 'published',
        paragraphs: ['Updated paragraph'],
        location: 'Москва',
      },
    });
    assert.equal(updateResponse.statusCode, 200);
    const updated = updateResponse.json();
    assert.equal(updated.status, 'published');
    assert.deepEqual(updated.paragraphs, ['Updated paragraph']);
    assert.equal(updated.location, 'Москва');

    const getPublicResponse = await app.inject({
      method: 'GET',
      url: `/api/events/${TEST_SLUG}`,
    });
    assert.equal(getPublicResponse.statusCode, 200);
    assert.equal(getPublicResponse.json().location, 'Москва');

    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/admin/events',
      headers: { cookie: sessionCookie },
    });
    assert.equal(listResponse.statusCode, 200);
    assert.ok(listResponse.json().items.some((item: { id: string }) => item.id === created.id));

    const deleteResponse = await app.inject({
      method: 'DELETE',
      url: `/api/admin/events/${created.id}`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(deleteResponse.statusCode, 204);
    createdEventId = null;

    const getAfterDelete = await app.inject({
      method: 'GET',
      url: `/api/admin/events/${created.id}`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(getAfterDelete.statusCode, 404);
  });

  it('POST /api/admin/events returns 409 on slug conflict', async (t) => {
    if (!process.env.DATABASE_URL) {
      t.skip('DATABASE_URL not set');
      return;
    }

    let sessionCookie: string;
    try {
      sessionCookie = await signInAsAdmin(app);
    } catch {
      t.skip('admin sign-in unavailable');
      return;
    }

    const payload = {
      title: 'Conflict test',
      slug: TEST_SLUG,
      format: 'offline',
      date: '2026-06-01',
    };

    const first = await app.inject({
      method: 'POST',
      url: '/api/admin/events',
      headers: { cookie: sessionCookie },
      payload,
    });

    if (first.statusCode === 503) {
      t.skip('database unavailable');
      return;
    }

    assert.equal(first.statusCode, 201);
    createdEventId = first.json().id;

    const second = await app.inject({
      method: 'POST',
      url: '/api/admin/events',
      headers: { cookie: sessionCookie },
      payload,
    });
    assert.equal(second.statusCode, 409);
    assert.equal(second.json().code, 'SLUG_CONFLICT');
  });
});
