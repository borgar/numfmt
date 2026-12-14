import { expect, test } from 'vitest';
import { format } from '../src/index.ts';

test('A comma between integer digits groups thousands', () => {
  expect(format('0,0', 1234567.89)).toBe('1,234,568');
  expect(format('0,00', 1234567.89)).toBe('1,234,568');
  expect(format('0,000', 1234567.89)).toBe('1,234,568');
  expect(format('0,0,0', 1234567.89)).toBe('1,234,568');
  expect(format('0,,0', 1234567.89)).toBe('1,234,568');
  expect(format('0,,,0', 1234567.89)).toBe('1,234,568');
  expect(format('0,0,,0', 1234567.89)).toBe('1,234,568');
  expect(format('0,0.00', 1234567.89)).toBe('1,234,567.89');
  expect(format('0,00.000', 1234567.89)).toBe('1,234,567.890');
  expect(format('00,0.000', 1234567.89)).toBe('1,234,567.890');
  expect(format('0,0 0/0', 1234567.89)).toBe('1,234,567 8/9');
});

test('A comma after the last digit scales by a thousand', () => {
  expect(format('0,', 1234567.89)).toBe('1235');
  expect(format('0,,', 1234567.89)).toBe('1');
  expect(format('0,,,', 1234567.89)).toBe('0');
  expect(format('0,', 12345)).toBe('12');
  // literals may follow the scale
  expect(format('0,x', 1234567.89)).toBe('1235x');
  expect(format('0,,x', 1234567.89)).toBe('1x');
  expect(format('0,x,', 1234567.89)).toBe('1235x,');
  expect(format('0x0,', 1234567.89)).toBe('123x5');
  // after the decimals
  expect(format('0.,', 1234567.89)).toBe('1235.');
  expect(format('0.0,', 1234567.89)).toBe('1234.6');
  expect(format('0.0,0,', 1234567.89)).toBe('1234.57');
  expect(format('00.00,', 1234567.89)).toBe('1234.57');
  expect(format('000.000,', 1234567.89)).toBe('1234.568');
  // directly before the decimals
  expect(format('0,.0', 1234567.89)).toBe('1234.6');
  expect(format('00,.00', 1234567.89)).toBe('1234.57');
  expect(format('000,.000', 1234567.89)).toBe('1234.568');
});

test('A comma that neither groups nor scales is ignored', () => {
  expect(format('0,x0', 1234567.89)).toBe('123456x8');
  expect(format('0, ,0', 1234567.89)).toBe('123456 ,8');
  expect(format('00, .00', 1234567.89)).toBe('1234567 .89');
  expect(format('00,. 00', 1234567.89)).toBe('1234567. 89');
  // in the decimals
  expect(format('0.,0', 1234567.89)).toBe('1234567.9');
  expect(format('00.,00', 1234567.89)).toBe('1234567.89');
  expect(format('000.,000', 1234567.89)).toBe('1234567.890');
  expect(format('0.0,0', 1234567.89)).toBe('1234567.89');
  expect(format('00.0,0', 1234567.89)).toBe('1234567.89');
  expect(format('000.0,00', 1234567.89)).toBe('1234567.890');
  expect(format('000.00,0', 1234567.89)).toBe('1234567.890');
  expect(format('00 .,00', 1234567.89)).toBe('1234567 .89');
  expect(format('00., 00', 1234567.89)).toBe('1234567. 89');
});

test('A comma that does not follow a digit or a point is a literal', () => {
  expect(format('x,0', 1234567.89)).toBe('x,1234568');
  expect(format('0x,', 1234567.89)).toBe('1234568x,');
  expect(format('0x,0', 1234567.89)).toBe('123456x,8');
  expect(format('0 ,', 1234567.89)).toBe('1234568 ,');
  expect(format('0 ,,', 1234567.89)).toBe('1234568 ,');
  expect(format('0 , 0', 1234567.89)).toBe('123456 , 8');
  expect(format('0.0 , 0 ,', 1234567.89)).toBe('1234567.8 , 9 ,');
  expect(format('00 ,.00', 1234567.89)).toBe('1234567 ,.89');
  expect(format('00. ,00', 1234567.89)).toBe('1234567. ,89');
  // a leading comma, compared with no comma
  expect(format('0x0', 1234567.89)).toBe('123456x8');
  expect(format(',0x0', 1234567.89)).toBe(',123456x8');
  expect(format('0.0', 1234567.89)).toBe('1234567.9');
  expect(format(',0.0', 1234567.89)).toBe(',1234567.9');
  expect(format('00.00', 1234567.89)).toBe('1234567.89');
  expect(format(',00.00', 1234567.89)).toBe(',1234567.89');
  expect(format('000.000', 1234567.89)).toBe('1234567.890');
  expect(format(',000.000', 1234567.89)).toBe(',1234567.890');
});

test('The comma scale combines with a percent', () => {
  expect(format('0,%', 12345)).toBe('1235%');
  expect(format('0.0,%', 12345)).toBe('1234.5%');
  expect(format('0.00,%', 1)).toBe('0.10%');
  expect(format('#,##0,%', 12345)).toBe('1,235%');
  expect(format('0.0,,%', 12345)).toBe('1.2%');
  expect(format('0,"x"%', 12345)).toBe('1235x%');
  expect(format('000,,.0%', 1234567.89)).toBe('123.5%');
  // the order of the percent and the scale does not matter
  expect(format('%0.0,', 12345)).toBe('%1234.5');
  // a percent alone is unchanged
  expect(format('0%', 12345)).toBe('1234500%');
});

test('The comma scale is ignored in exponent patterns', () => {
  expect(format('0,.0E+0', 1234567.89)).toBe('1.2E+6');
  expect(format('0,.00E+0', 1234567.89)).toBe('1.23E+6');
  expect(format('00,.00E+0', 1234567.89)).toBe('01.23E+6');
  expect(format('00.00E+0', 1234567.89)).toBe('01.23E+6');
  expect(format('000,.000E+0', 1234567.89)).toBe('001.235E+6');
  expect(format('000.000E+0', 1234567.89)).toBe('001.235E+6');
});

test('Grouping makes the exponent step at least 4', () => {
  // without grouping, the step is the number of integer digits
  expect(format('00E+0', 1234567.89)).toBe('01E+6');
  expect(format('##E+0', 1234567.89)).toBe('1E+6');
  // with grouping, the integer is at least "#,##0"
  expect(format('0,0E+0', 1234567.89)).toBe('123E+4');
  expect(format('0,,0E+0', 1234567.89)).toBe('123E+4');
  expect(format(',0,0E+0', 1234567.89)).toBe(',123E+4');
  expect(format('0,0.0E+0', 1234567.89)).toBe('123.5E+4');
  expect(format('0,00E+0', 1234567.89)).toBe('123E+4');
  expect(format('#,#E+0', 1234567.89)).toBe('123E+4');
  expect(format('#,##0E+0', 1234567.89)).toBe('123E+4');
  expect(format('00,00E+0', 1234567.89)).toBe('0,123E+4');
  expect(format('0,0E+0', 1234.5)).toBe('1,235E+0');
  // more than 4 integer digits set the step
  expect(format('00,000E+0', 1234567.89)).toBe('00,012E+5');
  expect(format('000,000E+0', 1234567.89)).toBe('000,001E+6');
});

test('A comma next to digit literals', () => {
  expect(format('01,', 1234567.89)).toBe('12351');
  expect(format('09,', 1234567.89)).toBe('12359');
  // Still unsolved by the formatter: digit interplay with 0#?
  // expect(format('01,0', 1234567.89)).toBe('1,234,5618');
  // expect(format('09,0', 1234567.89)).toBe('1,234,5698');
  // expect(format('0, 9', 1234567.89)).toBe('1234568 9');
});

test('A comma cannot group the parts of a fraction', () => {
  expect(() => format('0,0/0', '')).toThrow();
  expect(() => format('0/0,0', '')).toThrow();
  // expect(() => format('0 0/0,', '')).toThrow(); // "1234 4/7" gets emitted, same as Sheets
});

test('Digits after the decimals cancel the scale', () => {
  expect(format('0,.0 0,', 1234567.89)).toBe('1234.5 7');
  expect(format('0,,.0 0', 1234567.89)).toBe('1234567.8 9');
  expect(format('0,.00 0', 1234567.89)).toBe('1234567.89 0');
  expect(format('0,.0 #', 1234567.89)).toBe('1234567.8 9');
  expect(format('0,.0 ?', 1234567.89)).toBe('1234567.8 9');
  expect(format('0,.0"x"0', 1234.5)).toBe('1234.5x0');
  expect(format('0,.0,0x0', 1234567.89)).toBe('1234567.89x0');
});
