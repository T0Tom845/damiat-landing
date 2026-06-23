import type { IncomingHttpHeaders } from 'node:http';
import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import { ADMIN_EMAIL, readSeedAdminPasswordForTests } from '../test/admin-credentials.js';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';

const ADMIN_PASSWORD = readSeedAdminPasswordForTests();
const TEST_EMAIL = 'integration-test-user@damiat.ru';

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

describe('user routes', async () => {
  const app = await buildApp();
  let createdUserId: string | null = null;

  after(async () => {
    if (process.env.DATABASE_URL && createdUserId) {
      await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => {});
    }
    await prisma.user.deleteMany({ where: { email: TEST_EMAIL } }).catch(() => {});
    await app.close();
  });

  it('GET /api/admin/users returns 401 without session', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/admin/users',
    });

    assert.equal(response.statusCode, 401);
    assert.equal(response.json().code, 'UNAUTHORIZED');
  });

  it('admin CRUD: create, read, update, delete user in DB', async (t) => {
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
      url: '/api/admin/users',
      headers: { cookie: sessionCookie },
      payload: {
        organization: 'Integration Test Org',
        email: TEST_EMAIL,
        role: 'Менеджер',
        password: 'testpass123',
        passwordStatus: 'active',
      },
    });

    if (createResponse.statusCode === 503) {
      t.skip('database unavailable');
      return;
    }

    assert.equal(createResponse.statusCode, 201, createResponse.body);
    const created = createResponse.json();
    assert.equal(created.email, TEST_EMAIL);
    assert.equal(created.role, 'Менеджер');
    assert.equal(created.passwordStatus, 'active');
    createdUserId = created.id;

    const getResponse = await app.inject({
      method: 'GET',
      url: `/api/admin/users/${created.id}`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(getResponse.statusCode, 200);
    assert.equal(getResponse.json().organization, 'Integration Test Org');

    const updateResponse = await app.inject({
      method: 'PUT',
      url: `/api/admin/users/${created.id}`,
      headers: { cookie: sessionCookie },
      payload: {
        organization: 'Updated Org',
        email: TEST_EMAIL,
        role: 'Оператор',
        password: 'newpass1234',
        passwordStatus: 'pending',
      },
    });
    assert.equal(updateResponse.statusCode, 200, updateResponse.body);
    const updated = updateResponse.json();
    assert.equal(updated.organization, 'Updated Org');
    assert.equal(updated.role, 'Оператор');
    assert.equal(updated.passwordStatus, 'pending');

    const blockedSignIn = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-in/email',
      payload: {
        email: TEST_EMAIL,
        password: 'newpass1234',
      },
    });
    assert.notEqual(blockedSignIn.statusCode, 200, blockedSignIn.body);
    assert.match(blockedSignIn.body, /ожидает активации|FORBIDDEN/i);

    const listResponse = await app.inject({
      method: 'GET',
      url: '/api/admin/users',
      headers: { cookie: sessionCookie },
    });
    assert.equal(listResponse.statusCode, 200);
    assert.ok(listResponse.json().items.some((item: { id: string }) => item.id === created.id));

    const deleteResponse = await app.inject({
      method: 'DELETE',
      url: `/api/admin/users/${created.id}`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(deleteResponse.statusCode, 204);
    createdUserId = null;

    const getAfterDelete = await app.inject({
      method: 'GET',
      url: `/api/admin/users/${created.id}`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(getAfterDelete.statusCode, 404);
  });
});
