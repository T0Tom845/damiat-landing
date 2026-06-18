import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DamiatCalculatorFormValues } from './DamiatCalculatorBlock.types.js';
import {
  buildCalculatorShareUrl,
  parseCalculatorShareParams,
  serializeCalculatorShareParams,
} from './calculatorShare.js';

const sampleValues: DamiatCalculatorFormValues = {
  hectares: '536',
  yieldTonsPerHa: '28',
  device1: true,
  manualBasePricePerTon: '18000',
  priceAdjustPercent: 21,
  salesTonsByMonth: ['1250', '1250', '', '', '', '', '', '', '', '', '', ''],
  opexRubByMonth: Array(12).fill(''),
  salesPlanMode: 'custom',
};

describe('calculatorShare', () => {
  it('serializes scalar calculator params', () => {
    const params = serializeCalculatorShareParams(sampleValues);
    assert.equal(params.area, '536');
    assert.equal(params.productivity, '28');
    assert.equal(params.price, '18000');
    assert.equal(params.adjust, '21');
    assert.equal(params.device, undefined);
    assert.equal(params.plan, 'custom');
    assert.equal(params.sales, '1250,1250,,,,,,,,,,');
  });

  it('builds share url in #calculator&key=value format', () => {
    const url = buildCalculatorShareUrl(sampleValues, {
      origin: 'http://127.0.0.1:5175',
      pathname: '/',
    });
    assert.equal(
      url,
      'http://127.0.0.1:5175/#calculator&area=536&productivity=28&price=18000&adjust=21&plan=custom&sales=1250%2C1250%2C%2C%2C%2C%2C%2C%2C%2C%2C%2C',
    );
  });

  it('round-trips share params from hash', () => {
    const hash = buildCalculatorShareUrl(sampleValues, {
      origin: 'http://127.0.0.1:5175',
      pathname: '/',
    }).split('#')[1];

    const parsed = parseCalculatorShareParams(`#${hash}`);
    assert.deepEqual(parsed, {
      hectares: '536',
      yieldTonsPerHa: '28',
      manualBasePricePerTon: '18000',
      priceAdjustPercent: 21,
      salesPlanMode: 'custom',
      salesTonsByMonth: sampleValues.salesTonsByMonth,
    });
  });

  it('returns null for calculator anchor without params', () => {
    assert.equal(parseCalculatorShareParams('#calculator'), null);
  });
});
