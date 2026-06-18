import assert from 'node:assert/strict';

import { describe, it } from 'node:test';

import {

  validateCreatePartnerFields,

  validateUpdatePartnerFields,

} from './partner-validation.js';



describe('validateCreatePartnerFields', () => {

  it('requires non-empty name', () => {

    const missingName = validateCreatePartnerFields({ href: 'https://example.com' });

    assert.equal(missingName.ok, false);



    const emptyName = validateCreatePartnerFields({ name: '   ' });

    assert.equal(emptyName.ok, false);

  });



  it('returns normalized create payload', () => {

    const result = validateCreatePartnerFields({

      name: '  ЮгФрукт  ',

      href: ' https://yugfruit.ru ',

    });



    assert.equal(result.ok, true);

    if (result.ok) {

      assert.equal(result.data.name, 'ЮгФрукт');

      assert.equal(result.data.href, 'https://yugfruit.ru');

    }

  });



  it('rejects too long name', () => {

    const result = validateCreatePartnerFields({ name: 'x'.repeat(201) });

    assert.equal(result.ok, false);

  });

});



describe('validateUpdatePartnerFields', () => {

  it('allows partial updates', () => {

    const result = validateUpdatePartnerFields({ name: 'Новое имя' });

    assert.equal(result.ok, true);

    if (result.ok) {

      assert.deepEqual(result.data, { name: 'Новое имя' });

    }

  });



  it('rejects empty name', () => {

    const result = validateUpdatePartnerFields({ name: '   ' });

    assert.equal(result.ok, false);

  });



  it('clears href when blank string is sent', () => {

    const result = validateUpdatePartnerFields({ href: '   ' });

    assert.equal(result.ok, true);

    if (result.ok) {

      assert.equal(result.data.href, null);

    }

  });

});


