import { expect, test } from 'vitest';
import { format } from '../src/index.ts';

// Results from Excel for Windows, read off the cells of two workbooks that
// differ only in their date system.

const fmt1900 = (pattern: string, value: number) => format(pattern, value, {
  dateSpanLarge: false,
  dateErrorNumber: false,
  overflow: '#####'
});

// dateSpanLarge is left at its default (on): the 1904 system always uses
// the Excel date range.
const fmt1904 = (pattern: string, value: number) => format(pattern, value, {
  epoch1904: true,
  dateErrorNumber: false,
  overflow: '#####'
});

test('epoch1904: OFF', () => {
  expect(fmt1900('yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd', -0.5)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd', -2957003)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd', 0)).toBe('1900-01-00');
  expect(fmt1900('yyyy-mm-dd', -1)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd', 2957003)).toBe('9995-12-30');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', 2957003.99999)).toBe('9995-12-30 23:59:59');
  expect(fmt1900('yyyy-mm-dd', 2957004)).toBe('9995-12-31');
  expect(fmt1900('yyyy-mm-dd', -2957004)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', -2957003.99999)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd', 2958465)).toBe('9999-12-31');
  expect(fmt1900('yyyy-mm-dd', 2958466)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd', 59)).toBe('1900-02-28');
  expect(fmt1900('yyyy-mm-dd', 60)).toBe('1900-02-29');
  expect(fmt1900('yyyy-mm-dd', 61)).toBe('1900-03-01');
  expect(fmt1900('yyyy-mm-dd', -60)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', -0.5)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', -1.25)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', -1.75)).toBe('#####');
  expect(fmt1900('hh:mm:ss', -0.25)).toBe('#####');
  expect(fmt1900('h:mm AM/PM', -0.25)).toBe('#####');
  expect(fmt1900('ss.000', -1.5)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', -0.999999999)).toBe('#####');
  expect(fmt1900('[h]:mm', -0.5)).toBe('#####');
  expect(fmt1900('[h]:mm:ss', -1.5)).toBe('#####');
  expect(fmt1900('[mm]:ss', -0.5)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd hh:mm:ss', 1.5)).toBe('1900-01-01 12:00:00');
  expect(fmt1900('dddd yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('dddd yyyy-mm-dd', 2)).toBe('Monday 1900-01-02');
  expect(fmt1900('ddd d mmmm yyyy', -40)).toBe('#####');
  expect(fmt1900('mmm yy', -400)).toBe('#####');
  expect(fmt1900('yy', -36525)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd;yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('yyyy-mm-dd;"neg "yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('[Red]yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('[<0]"neg "yyyy-mm-dd;yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('"x"yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('dd/mm/yyyy', -2)).toBe('#####');
  expect(fmt1900('B1yyyy-mm-dd', 0)).toBe('1900-01-00');
  expect(fmt1900('B1yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('B2yyyy-mm-dd', 100)).toBe('1317-12-09');
  expect(fmt1900('B2yyyy-mm-dd', -2)).toBe('#####');
  expect(fmt1900('[$-ar-SA]yyyy-mm-dd', 100)).toBe('1900-04-09');
  expect(fmt1900('0.00', -2)).toBe('-2.00');
  expect(fmt1900('General', -2)).toBe('-2');
});

test('epoch1904: ON', () => {
  expect(fmt1904('yyyy-mm-dd', -2)).toBe('-1904-01-03');
  expect(fmt1904('yyyy-mm-dd', -0.5)).toBe('-1904-01-01');
  expect(fmt1904('yyyy-mm-dd', -2957003)).toBe('-9999-12-31');
  expect(fmt1904('yyyy-mm-dd', 0)).toBe('1904-01-01');
  expect(fmt1904('yyyy-mm-dd', -1)).toBe('-1904-01-02');
  expect(fmt1904('yyyy-mm-dd', 2957003)).toBe('9999-12-31');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', 2957003.99999)).toBe('9999-12-31 23:59:59');
  expect(fmt1904('yyyy-mm-dd', 2957004)).toBe('#####');
  expect(fmt1904('yyyy-mm-dd', -2957004)).toBe('#####');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', -2957003.99999)).toBe('-9999-12-31 23:59:59');
  expect(fmt1904('yyyy-mm-dd', 2958465)).toBe('#####');
  expect(fmt1904('yyyy-mm-dd', 2958466)).toBe('#####');
  expect(fmt1904('yyyy-mm-dd', 59)).toBe('1904-02-29');
  expect(fmt1904('yyyy-mm-dd', 60)).toBe('1904-03-01');
  expect(fmt1904('yyyy-mm-dd', 61)).toBe('1904-03-02');
  expect(fmt1904('yyyy-mm-dd', -60)).toBe('-1904-03-01');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', -0.5)).toBe('-1904-01-01 12:00:00');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', -1.25)).toBe('-1904-01-02 06:00:00');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', -1.75)).toBe('-1904-01-02 18:00:00');
  expect(fmt1904('hh:mm:ss', -0.25)).toBe('-06:00:00');
  expect(fmt1904('h:mm AM/PM', -0.25)).toBe('-6:00 AM');
  expect(fmt1904('ss.000', -1.5)).toBe('-00.000');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', -0.999999999)).toBe('-1904-01-02 00:00:00');
  expect(fmt1904('[h]:mm', -0.5)).toBe('-12:00');
  expect(fmt1904('[h]:mm:ss', -1.5)).toBe('-36:00:00');
  expect(fmt1904('[mm]:ss', -0.5)).toBe('-720:00');
  expect(fmt1904('yyyy-mm-dd hh:mm:ss', 1.5)).toBe('1904-01-02 12:00:00');
  expect(fmt1904('dddd yyyy-mm-dd', -2)).toBe('-Sunday 1904-01-03');
  expect(fmt1904('dddd yyyy-mm-dd', 2)).toBe('Sunday 1904-01-03');
  expect(fmt1904('ddd d mmmm yyyy', -40)).toBe('-Wed 10 February 1904');
  expect(fmt1904('mmm yy', -400)).toBe('-Feb 05');
  expect(fmt1904('yy', -36525)).toBe('-04');
  expect(fmt1904('yyyy-mm-dd;yyyy-mm-dd', -2)).toBe('1904-01-03');
  expect(fmt1904('yyyy-mm-dd;"neg "yyyy-mm-dd', -2)).toBe('neg 1904-01-03');
  expect(fmt1904('[Red]yyyy-mm-dd', -2)).toBe('-1904-01-03');
  expect(fmt1904('[<0]"neg "yyyy-mm-dd;yyyy-mm-dd', -2)).toBe('neg 1904-01-03');
  expect(fmt1904('"x"yyyy-mm-dd', -2)).toBe('-x1904-01-03');
  expect(fmt1904('dd/mm/yyyy', -2)).toBe('-03/01/1904');
  expect(fmt1904('B1yyyy-mm-dd', 0)).toBe('1904-01-01');
  expect(fmt1904('B1yyyy-mm-dd', -2)).toBe('-1904-01-03');
  expect(fmt1904('B2yyyy-mm-dd', 100)).toBe('1322-01-25');
  expect(fmt1904('B2yyyy-mm-dd', -2)).toBe('-1321-10-15');
  expect(fmt1904('[$-ar-SA]yyyy-mm-dd', 100)).toBe('1904-04-10');
  expect(fmt1904('0.00', -2)).toBe('-2.00');
  expect(fmt1904('General', -2)).toBe('-2');
});

test('epoch1904 is off by default', () => {
  expect(format('yyyy-mm-dd', 0)).toBe('1900-01-00');
});
