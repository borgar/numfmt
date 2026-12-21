import { describe, expect, test } from 'vitest';
import { format } from '../src/index.ts';

test('General format', () => {
  expect(format('General', undefined)).toBe('');
  expect(format('General', null)).toBe('');
});

test('No decimal point', () => {
  expect(format('General', 0.9999999999999999)).toBe('1');
  expect(format('General', 0.999999999999999)).toBe('1');
  expect(format('General', 0.99999999999999)).toBe('1');
  expect(format('General', 0.9999999999999)).toBe('1');
  expect(format('General', 0.999999999999)).toBe('1');
  expect(format('General', 0.99999999999)).toBe('1');
  expect(format('General', 0.9999999999)).toBe('1'); // Sheets emits "0.9999999999" here which is not by spec
  expect(format('General', 0.999999999)).toBe('0.999999999'); // Excel yeilds a "1" here, but this is not by spec
  expect(format('General', 0.99999999)).toBe('0.99999999');
  expect(format('General', 0.9999999)).toBe('0.9999999');
  expect(format('General', 0.999999)).toBe('0.999999');
});

test('General scientific notation digits match Excel (#105)', () => {
  expect(format('General', 1.23456789E+98)).toBe('1.23457E+98');
  expect(format('General', 1.23456789E+99)).toBe('1.2346E+99');
  expect(format('General', 1.23456789E+307)).toBe('1.2346E+307');
  expect(format('General', 1.23456789E-200)).toBe('1.2346E-200');
  expect(format('General', 9.999994E+200)).toBe('1E+201');
  expect(format('General', 9.999994E-99)).toBe('1E-98');
});

test('General: mantissa carry from rounding bumps the exponent (#105)', () => {
  expect(format('General', 999999999999997)).toBe('1E+15');
  expect(format('General', -999999999999997)).toBe('-1E+15');
  expect(format('General', 999999500000001)).toBe('1E+15');
  expect(format('General', 99999999999999.7)).toBe('1E+14');
  expect(format('General', 9.9999999999997E-11)).toBe('1E-10');
  expect(format('General', 999999999999999)).toBe('1E+15');
});

describe('General: generalWidth option', () => {
  expect(format('General', 123456789, { generalWidth: 9 })).toBe('123456789');
  expect(format('General', 123456789, { generalWidth: 8 })).toBe('1.23E+08');
  expect(format('General', 123456789, { generalWidth: 7 })).toBe('1.2E+08');
  expect(format('General', 123456789, { generalWidth: 6 })).toBe('1E+08');
  expect(format('General', 123456789, { generalWidth: 5 })).toBe('1E+08');
  expect(format('General', 123456789, { generalWidth: 4 })).toBe('1E+08');
  expect(format('General', -123456789, { generalWidth: 9 })).toBe('-123456789');
  expect(format('General', -123456789, { generalWidth: 8 })).toBe('-1.23E+08');
  expect(format('General', 3.14159265, { generalWidth: 6 })).toBe('3.1416');
  expect(format('General', 1234.56, { generalWidth: 5 })).toBe('1235');
  expect(format('General', 99999.7, { generalWidth: 5 })).toBe('1E+05');
  expect(format('General', 0.000123456, { generalWidth: 8 })).toBe('0.000123');
  expect(format('General', 0.0001, { generalWidth: 5 })).toBe('1E-04');
  expect(format('General', 1.23456789E+150, { generalWidth: 8 })).toBe('1.2E+150');
  expect(format('General', 123456789012345, { generalWidth: 15 })).toBe('123456789012345');
  expect(format('General', 1.23456789012345, { generalWidth: 15 })).toBe('1.2345678901235');
  expect(format('General', 123456789012, { generalWidth: 11 })).toBe('1.23457E+11');
  expect(format('General', 0.000123456789, { generalWidth: 11 })).toBe('0.000123457');

  test('generalWidth = 20', () => {
    expect(format('General', 0, { generalWidth: 20 })).toBe('0');
    expect(format('General', 123, { generalWidth: 20 })).toBe('123');
    expect(format('General', -2.5, { generalWidth: 20 })).toBe('-2.5');
    expect(format('General', 0.1, { generalWidth: 20 })).toBe('0.1');
    expect(format('General', 1 / 3, { generalWidth: 20 })).toBe('0.333333333333333');
    expect(format('General', 1234567890123456, { generalWidth: 20 })).toBe('1234567890123460');
    expect(format('General', 1e19, { generalWidth: 20 })).toBe('10000000000000000000');
    expect(format('General', 12345678901234500000, { generalWidth: 20 })).toBe('12345678901234500000');
    expect(format('General', -1e19, { generalWidth: 20 })).toBe('-10000000000000000000');
    expect(format('General', 1e-18, { generalWidth: 20 })).toBe('0.000000000000000001');
    expect(format('General', 1.5e-17, { generalWidth: 20 })).toBe('0.000000000000000015');
    expect(format('General', 1e20, { generalWidth: 20 })).toBe('1E+20');
    expect(format('General', 1e21, { generalWidth: 20 })).toBe('1E+21');
    expect(format('General', 1.5e-18, { generalWidth: 20 })).toBe('1.5E-18');
    expect(format('General', -1e-30, { generalWidth: 20 })).toBe('-1E-30');
    expect(format('General', 1.23456789012345e25, { generalWidth: 20 })).toBe('1.23456789012345E+25');
  });
});
