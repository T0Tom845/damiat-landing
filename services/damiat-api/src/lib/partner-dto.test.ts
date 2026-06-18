import assert from 'node:assert/strict';

import { describe, it } from 'node:test';

import type { Partner } from '@prisma/client';

import { toPartnerDto } from './partner-dto.js';



const baseRecord: Partner = {

  id: 'partner-1',

  name: 'АгроХолдинг',

  logoFilename: 'partner-1.png',

  href: 'https://example.com',

  sortOrder: 0,

  createdAt: new Date('2026-06-12T12:00:00.000Z'),

  updatedAt: new Date('2026-06-12T15:30:00.000Z'),

};



describe('toPartnerDto', () => {

  it('maps DB record to API shape with logo URL', () => {

    const dto = toPartnerDto(baseRecord);



    assert.equal(dto.id, 'partner-1');

    assert.equal(dto.kind, 'partner');

    assert.equal(dto.name, 'АгроХолдинг');

    assert.equal(dto.imageSrc, '/uploads/partners/partner-1.png');

    assert.equal(dto.href, 'https://example.com');

    assert.equal(dto.updatedAt, '2026-06-12');

  });



  it('omits imageSrc when logo is missing', () => {

    const dto = toPartnerDto({ ...baseRecord, logoFilename: null, href: null });

    assert.equal(dto.imageSrc, undefined);

    assert.equal(dto.href, undefined);

  });

});


