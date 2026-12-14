import { expect, test } from 'vitest';
import { format } from '../src/index.ts';

const fmt = (pattern: string) => format(pattern, 1234567.89);

test('A comma between integer digits groups thousands', () => {
  expect(fmt('0,0')).toBe('1,234,568');
  expect(fmt('0,00')).toBe('1,234,568');
  expect(fmt('0,000')).toBe('1,234,568');
  expect(fmt('0,0,0')).toBe('1,234,568');
  expect(fmt('0,,0')).toBe('1,234,568');
  expect(fmt('0,,,0')).toBe('1,234,568');
  expect(fmt('0,0,,0')).toBe('1,234,568');
  expect(fmt('0,0.00')).toBe('1,234,567.89');
  expect(fmt('0,00.000')).toBe('1,234,567.890');
  expect(fmt('00,0.000')).toBe('1,234,567.890');
  expect(fmt('0,0 0/0')).toBe('1,234,567 8/9');
});

test('A comma after the last digit scales by a thousand', () => {
  expect(fmt('0,')).toBe('1235');
  expect(fmt('0,,')).toBe('1');
  expect(fmt('0,,,')).toBe('0');
  expect(format('0,', 12345)).toBe('12');
  // literals may follow the scale
  expect(fmt('0,x')).toBe('1235x');
  expect(fmt('0,,x')).toBe('1x');
  expect(fmt('0,x,')).toBe('1235x,');
  expect(fmt('0x0,')).toBe('123x5');
  // after the decimals
  expect(fmt('0.,')).toBe('1235.');
  expect(fmt('0.0,')).toBe('1234.6');
  expect(fmt('0.0,0,')).toBe('1234.57');
  expect(fmt('00.00,')).toBe('1234.57');
  expect(fmt('000.000,')).toBe('1234.568');
  // directly before the decimals
  expect(fmt('0,.0')).toBe('1234.6');
  expect(fmt('00,.00')).toBe('1234.57');
  expect(fmt('000,.000')).toBe('1234.568');
});

test('A comma that neither groups nor scales is ignored', () => {
  expect(fmt('0,x0')).toBe('123456x8');
  expect(fmt('0, ,0')).toBe('123456 ,8');
  expect(fmt('00, .00')).toBe('1234567 .89');
  expect(fmt('00,. 00')).toBe('1234567. 89');
  // in the decimals
  expect(fmt('0.,0')).toBe('1234567.9');
  expect(fmt('00.,00')).toBe('1234567.89');
  expect(fmt('000.,000')).toBe('1234567.890');
  expect(fmt('0.0,0')).toBe('1234567.89');
  expect(fmt('00.0,0')).toBe('1234567.89');
  expect(fmt('000.0,00')).toBe('1234567.890');
  expect(fmt('000.00,0')).toBe('1234567.890');
  expect(fmt('00 .,00')).toBe('1234567 .89');
  expect(fmt('00., 00')).toBe('1234567. 89');
});

test('A comma that does not follow a digit or a point is a literal', () => {
  expect(fmt('x,0')).toBe('x,1234568');
  expect(fmt('0x,')).toBe('1234568x,');
  expect(fmt('0x,0')).toBe('123456x,8');
  expect(fmt('0 ,')).toBe('1234568 ,');
  expect(fmt('0 ,,')).toBe('1234568 ,');
  expect(fmt('0 , 0')).toBe('123456 , 8');
  expect(fmt('0.0 , 0 ,')).toBe('1234567.8 , 9 ,');
  expect(fmt('00 ,.00')).toBe('1234567 ,.89');
  expect(fmt('00. ,00')).toBe('1234567. ,89');
  // a leading comma, compared with no comma
  expect(fmt('0x0')).toBe('123456x8');
  expect(fmt(',0x0')).toBe(',123456x8');
  expect(fmt('0.0')).toBe('1234567.9');
  expect(fmt(',0.0')).toBe(',1234567.9');
  expect(fmt('00.00')).toBe('1234567.89');
  expect(fmt(',00.00')).toBe(',1234567.89');
  expect(fmt('000.000')).toBe('1234567.890');
  expect(fmt(',000.000')).toBe(',1234567.890');
});

test('The comma scale combines with a percent', () => {
  expect(format('0,%', 12345)).toBe('1235%');
  expect(format('0.0,%', 12345)).toBe('1234.5%');
  expect(format('0.00,%', 1)).toBe('0.10%');
  expect(format('#,##0,%', 12345)).toBe('1,235%');
  expect(format('0.0,,%', 12345)).toBe('1.2%');
  expect(format('0,"x"%', 12345)).toBe('1235x%');
  expect(fmt('000,,.0%')).toBe('123.5%');
  // the order of the percent and the scale does not matter
  expect(format('%0.0,', 12345)).toBe('%1234.5');
  // a percent alone is unchanged
  expect(format('0%', 12345)).toBe('1234500%');
});

test('The comma scale is ignored in exponent patterns', () => {
  expect(fmt('0,.0E+0')).toBe('1.2E+6');
  expect(fmt('0,.00E+0')).toBe('1.23E+6');
  expect(fmt('00,.00E+0')).toBe('01.23E+6');
  expect(fmt('00.00E+0')).toBe('01.23E+6');
  expect(fmt('000,.000E+0')).toBe('001.235E+6');
  expect(fmt('000.000E+0')).toBe('001.235E+6');
});

test('Grouping makes the exponent step at least 4', () => {
  // without grouping, the step is the number of integer digits
  expect(fmt('00E+0')).toBe('01E+6');
  expect(fmt('##E+0')).toBe('1E+6');
  // with grouping, the integer is at least "#,##0"
  expect(fmt('0,0E+0')).toBe('123E+4');
  expect(fmt('0,,0E+0')).toBe('123E+4');
  expect(fmt(',0,0E+0')).toBe(',123E+4');
  expect(fmt('0,0.0E+0')).toBe('123.5E+4');
  expect(fmt('0,00E+0')).toBe('123E+4');
  expect(fmt('#,#E+0')).toBe('123E+4');
  expect(fmt('#,##0E+0')).toBe('123E+4');
  expect(fmt('00,00E+0')).toBe('0,123E+4');
  expect(format('0,0E+0', 1234.5)).toBe('1,235E+0');
  // more than 4 integer digits set the step
  expect(fmt('00,000E+0')).toBe('00,012E+5');
  expect(fmt('000,000E+0')).toBe('000,001E+6');
});

test('A comma next to digit literals', () => {
  expect(fmt('01,')).toBe('12351');
  expect(fmt('09,')).toBe('12359');
  // Still unsolved by the formatter: digit interplay with 0#?
  // expect(fmt('01,0')).toBe('1,234,5618');
  // expect(fmt('09,0')).toBe('1,234,5698');
  // expect(fmt('0, 9')).toBe('1234568 9');
});

test('A comma cannot group the parts of a fraction', () => {
  expect(() => format('0,0/0', '')).toThrow();
  expect(() => format('0/0,0', '')).toThrow();
  // expect(() => format('0 0/0,', '')).toThrow(); // "1234 4/7" gets emitted, same as Sheets
});
