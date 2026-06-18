import assert from 'node:assert/strict';

import { mkdtemp, readFile, rm } from 'node:fs/promises';

import os from 'node:os';

import path from 'node:path';

import { after, before, describe, it } from 'node:test';

import {

  buildPartnerLogoFilename,

  buildPartnerLogoUrl,

  deletePartnerLogo,

  savePartnerLogo,

  validatePartnerLogoUpload,

} from './partner-logo.js';



describe('partner logo helpers', () => {

  let tempDir = '';



  before(async () => {

    tempDir = await mkdtemp(path.join(os.tmpdir(), 'damiat-partner-logo-'));

    process.env.PARTNERS_UPLOAD_DIR = tempDir;

  });



  after(async () => {

    delete process.env.PARTNERS_UPLOAD_DIR;

    if (tempDir) {

      await rm(tempDir, { recursive: true, force: true });

    }

  });



  it('buildPartnerLogoFilename uses partner id in filename', () => {

    assert.equal(buildPartnerLogoFilename('clxyz123', '.png'), 'clxyz123.png');

  });



  it('buildPartnerLogoUrl returns public path', () => {

    assert.equal(buildPartnerLogoUrl('clxyz123.png'), '/uploads/partners/clxyz123.png');

    assert.equal(buildPartnerLogoUrl(null), undefined);

  });



  it('validatePartnerLogoUpload accepts png and rejects unknown mime', () => {

    const ok = validatePartnerLogoUpload('image/png', 128, 'logo.png');

    assert.equal(ok.ok, true);

    if (ok.ok) {

      assert.equal(ok.extension, '.png');

    }



    const bad = validatePartnerLogoUpload('application/pdf', 128, 'logo.pdf');

    assert.equal(bad.ok, false);

  });



  it('savePartnerLogo writes file and deletePartnerLogo removes it', async () => {

    const partnerId = 'test-partner-id';

    const buffer = Buffer.from([0x89, 0x50, 0x4e, 0x47]);



    const filename = await savePartnerLogo(partnerId, buffer, '.png');

    assert.equal(filename, `${partnerId}.png`);



    const saved = await readFile(path.join(tempDir, filename));

    assert.deepEqual(saved, buffer);



    await deletePartnerLogo(filename);

    await assert.rejects(readFile(path.join(tempDir, filename)));

  });

});


