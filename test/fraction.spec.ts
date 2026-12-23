import { expect, test } from 'vitest';
import { format } from '../src/index.ts';

test('More fraction cases', () => {
  expect(() => format('0/', '')).toThrow();
  expect(() => format('/0', '')).toThrow();
  expect(() => format('/', '')).toThrow();

  expect(format('0/0', 0)).toBe('0/1');
  expect(format('0/0', 1)).toBe('1/1');
  expect(format('0/0', 123)).toBe('123/1');
  expect(format('0/0', 12.345)).toBe('37/3');
  expect(format('0 0/0', 0)).toBe('0 0/1');
  expect(format('0 0/0', 1)).toBe('1 0/1');
  expect(format('0 0/0', 123)).toBe('123 0/1');
  expect(format('0 0/0', 12.345)).toBe('12 1/3');

  expect(format('?/?', 0)).toBe('0/1');
  expect(format('?/?', 1)).toBe('1/1');
  expect(format('?/?', 123)).toBe('123/1');
  expect(format('?/?', 12.345)).toBe('37/3');
  expect(format('? ?/?', 0)).toBe('0    ');
  expect(format('? ?/?', 1)).toBe('1    ');
  expect(format('? ?/?', 123)).toBe('123    ');
  expect(format('? ?/?', 12.345)).toBe('12 1/3');

  expect(format('#/#', 0)).toBe('0/1');
  expect(format('#/#', 1)).toBe('1/1');
  expect(format('#/#', 123)).toBe('123/1');
  expect(format('#/#', 12.345)).toBe('37/3');
  expect(format('# #/#', 0)).toBe('0');
  expect(format('# #/#', 1)).toBe('1');
  expect(format('# #/#', 123)).toBe('123');
  expect(format('# #/#', 12.345)).toBe('12 1/3');
});

test('Improper fractions close to a whole number', () => {
  // the best fraction is the whole number over 1, not 0/1
  expect(format('?/?', 1.05)).toBe('1/1');
  expect(format('?/?', 2.01)).toBe('2/1');
  expect(format('?/?', -1.05)).toBe('-1/1');
  expect(format('0/0', 10.05)).toBe('10/1');
  expect(format('??/??', 2.001)).toBe(' 2/1 ');
  // a small value still reads as 0/1
  expect(format('?/?', 0.05)).toBe('0/1');
  expect(format('?/?', 0.95)).toBe('1/1');
});

test('a fixed denominator is shown with its numerator', () => {
  expect(format('# 0/4', 1)).toBe('1 0/4');
  expect(format('0 0/4', 0)).toBe('0 0/4');
  expect(format('0 0/16', 2.01)).toBe('2 0/16');
  expect(format('0 00/16', 1.999)).toBe('2 00/16');
  expect(format('0" and "0/8', -3)).toBe('-3 and 0/8');
  expect(format('0/4', 0)).toBe('0/4');
  expect(format('0/4', 0.01)).toBe('0/4');
  expect(format('?/8', 0)).toBe('0/8');
  expect(format('?/8', 0.05)).toBe('0/8');
  expect(format('??/16', 0.005)).toBe(' 0/16');
  expect(format('#/100', 0.001)).toBe('0/100');
});

test('a fixed denominator is hidden with its numerator', () => {
  expect(format('# #/8', 1)).toBe('1');
  expect(format('0 #/8', 0.01)).toBe('0');
  expect(format('# #/100', 1)).toBe('1');
  expect(format('0" and "#/100', 1.001)).toBe('1');
  expect(format('# #/8', 1.5)).toBe('1 4/8');
  expect(format('# ?/8', 1)).toBe('1    ');
  expect(format('# ??/16', 0)).toBe('0      ');
});

test('a required zero integer keeps its separator when the fraction has optional digits', () => {
  expect(format('0 #/#', 0.5)).toBe('0 1/2');
  expect(format('0 #/?', 0.5)).toBe('0 1/2');
  expect(format('0 #/#', 1.5)).toBe('1 1/2');
  expect(format('# #/#', 0.5)).toBe('1/2');
});
