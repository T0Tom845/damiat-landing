import type { IncomingHttpHeaders } from 'node:http';

import assert from 'node:assert/strict';

import { access, mkdtemp, readFile, rm } from 'node:fs/promises';

import os from 'node:os';

import path from 'node:path';

import { after, before, describe, it } from 'node:test';

import { buildApp } from '../app.js';
import { ADMIN_EMAIL, readSeedAdminPasswordForTests } from '../test/admin-credentials.js';
import { getPartnerLogoAbsolutePath } from '../lib/partner-logo.js';

import { prisma } from '../lib/prisma.js';



const ADMIN_PASSWORD = readSeedAdminPasswordForTests();

const TEST_PARTNER_NAME = 'Integration Test Partner';



// Minimal valid 1x1 PNG

const PNG_BYTES = Buffer.from(

  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',

  'base64',

);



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



function buildMultipartBody(

  fields: Record<string, string>,

  file?: { field: string; filename: string; contentType: string; data: Buffer },

): { body: Buffer; contentType: string } {

  const boundary = 'integrationtestboundary';

  const chunks: Buffer[] = [];



  for (const [name, value] of Object.entries(fields)) {

    chunks.push(

      Buffer.from(

        `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`,

      ),

    );

  }



  if (file) {

    chunks.push(

      Buffer.from(

        `--${boundary}\r\nContent-Disposition: form-data; name="${file.field}"; filename="${file.filename}"\r\nContent-Type: ${file.contentType}\r\n\r\n`,

      ),

    );

    chunks.push(file.data);

    chunks.push(Buffer.from('\r\n'));

  }



  chunks.push(Buffer.from(`--${boundary}--\r\n`));



  return {

    body: Buffer.concat(chunks),

    contentType: `multipart/form-data; boundary=${boundary}`,

  };

}



describe('partner routes', async () => {

  const uploadDir = await mkdtemp(path.join(os.tmpdir(), 'damiat-partner-routes-'));

  process.env.PARTNERS_UPLOAD_DIR = uploadDir;

  const { buildApp } = await import('../app.js');

  const app = await buildApp();

  let createdPartnerId: string | null = null;



  before(async () => {

    if (!process.env.DATABASE_URL) {

      return;

    }



    await prisma.partner.deleteMany({ where: { name: TEST_PARTNER_NAME } });

  });



  after(async () => {

    if (process.env.DATABASE_URL && createdPartnerId) {

      const record = await prisma.partner.findUnique({ where: { id: createdPartnerId } }).catch(() => null);

      if (record?.logoFilename) {

        await rm(getPartnerLogoAbsolutePath(record.logoFilename), { force: true }).catch(() => {});

      }

      await prisma.partner.deleteMany({ where: { id: createdPartnerId } }).catch(() => {});

    }

    await prisma.partner.deleteMany({ where: { name: TEST_PARTNER_NAME } }).catch(() => {});

    delete process.env.PARTNERS_UPLOAD_DIR;

    if (uploadDir) {

      await rm(uploadDir, { recursive: true, force: true });

    }

    await app.close();

  });



  it('GET /api/admin/partners returns 401 without session', async () => {

    const response = await app.inject({

      method: 'GET',

      url: '/api/admin/partners',

    });



    assert.equal(response.statusCode, 401);

    assert.equal(response.json().code, 'UNAUTHORIZED');

  });



  it('GET /api/partners returns public list', async (t) => {

    if (!process.env.DATABASE_URL) {

      t.skip('DATABASE_URL not set');

      return;

    }



    const response = await app.inject({

      method: 'GET',

      url: '/api/partners',

    });



    if (response.statusCode === 503) {

      t.skip('database unavailable');

      return;

    }



    assert.equal(response.statusCode, 200);

    const body = response.json();

    assert.ok(Array.isArray(body.items));

    for (const item of body.items) {

      assert.equal(item.kind, 'partner');

      assert.ok(typeof item.name === 'string');

    }

  });



  it('admin CRUD: create with logo, read, update, delete partner in DB and on disk', async (t) => {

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



    const createMultipart = buildMultipartBody(

      {

        name: TEST_PARTNER_NAME,

        href: 'https://example.com/partner',

      },

      {

        field: 'logo',

        filename: 'logo.png',

        contentType: 'image/png',

        data: PNG_BYTES,

      },

    );



    const createResponse = await app.inject({

      method: 'POST',

      url: '/api/admin/partners',

      headers: {

        cookie: sessionCookie,

        'content-type': createMultipart.contentType,

      },

      payload: createMultipart.body,

    });



    if (createResponse.statusCode === 503) {

      t.skip('database unavailable');

      return;

    }



    assert.equal(createResponse.statusCode, 201, createResponse.body);

    const created = createResponse.json();

    assert.equal(created.kind, 'partner');

    assert.equal(created.name, TEST_PARTNER_NAME);

    assert.equal(created.href, 'https://example.com/partner');

    assert.ok(created.imageSrc?.startsWith('/uploads/partners/'));

    createdPartnerId = created.id;



    const dbRecord = await prisma.partner.findUnique({ where: { id: created.id } });

    assert.ok(dbRecord);

    assert.equal(dbRecord?.name, TEST_PARTNER_NAME);

    assert.ok(dbRecord?.logoFilename?.startsWith(`${created.id}.`));



    const logoPath = getPartnerLogoAbsolutePath(dbRecord!.logoFilename!);

    const logoOnDisk = await readFile(logoPath);

    assert.deepEqual(logoOnDisk, PNG_BYTES);



    const staticResponse = await app.inject({

      method: 'GET',

      url: created.imageSrc,

    });

    assert.equal(staticResponse.statusCode, 200);

    assert.deepEqual(staticResponse.rawPayload, PNG_BYTES);



    const getAdminResponse = await app.inject({

      method: 'GET',

      url: `/api/admin/partners/${created.id}`,

      headers: { cookie: sessionCookie },

    });

    assert.equal(getAdminResponse.statusCode, 200);

    assert.equal(getAdminResponse.json().name, TEST_PARTNER_NAME);



    const getPublicResponse = await app.inject({

      method: 'GET',

      url: `/api/partners/${created.id}`,

    });

    assert.equal(getPublicResponse.statusCode, 200);

    assert.equal(getPublicResponse.json().name, TEST_PARTNER_NAME);



    const updateResponse = await app.inject({

      method: 'PUT',

      url: `/api/admin/partners/${created.id}`,

      headers: { cookie: sessionCookie },

      payload: {

        name: 'Updated Partner Name',

        href: '',

      },

    });

    assert.equal(updateResponse.statusCode, 200);

    const updated = updateResponse.json();

    assert.equal(updated.name, 'Updated Partner Name');

    assert.equal(updated.href, undefined);



    const listResponse = await app.inject({

      method: 'GET',

      url: '/api/admin/partners',

      headers: { cookie: sessionCookie },

    });

    assert.equal(listResponse.statusCode, 200);

    assert.ok(listResponse.json().items.some((item: { id: string }) => item.id === created.id));



    const deleteResponse = await app.inject({

      method: 'DELETE',

      url: `/api/admin/partners/${created.id}`,

      headers: { cookie: sessionCookie },

    });

    assert.equal(deleteResponse.statusCode, 204);

    createdPartnerId = null;



    await assert.rejects(access(logoPath));



    const getAfterDelete = await app.inject({

      method: 'GET',

      url: `/api/admin/partners/${created.id}`,

      headers: { cookie: sessionCookie },

    });

    assert.equal(getAfterDelete.statusCode, 404);

  });



  it('POST /api/admin/partners returns 400 without logo', async (t) => {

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



    const multipart = buildMultipartBody({ name: 'No logo partner' });

    const response = await app.inject({

      method: 'POST',

      url: '/api/admin/partners',

      headers: {

        cookie: sessionCookie,

        'content-type': multipart.contentType,

      },

      payload: multipart.body,

    });



    if (response.statusCode === 503) {

      t.skip('database unavailable');

      return;

    }



    assert.equal(response.statusCode, 400);

    assert.equal(response.json().code, 'VALIDATION_ERROR');

  });

});


