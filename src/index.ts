/**
 * The numfmt library formats numbers according to a specifier string as defined in ECMA-376.
 * The library tries its best to emulate the inns and outs of what the Excel spreadsheet
 * software does.
 *
 * @packageDocumentation
 * @module numfmt
 */

export {
  getLocale,
  parseLocale,
  addLocale,
  listLocales
} from './locale.ts';

import { defaultOptions, type FormatOptions } from './options.ts';

export { delocalize } from './delocalize.ts';
export { round } from './round.ts';
export { dec2frac } from './dec2frac.ts';
export type { FormatOptions } from './options.ts';
export type {
  TokenType,
  Token,
  FormatDateInfo,
  FormatInfo
} from './types.ts';
// dprint-ignore
/**
 * @ignore
 */
export {
  TOKEN_GENERAL, TOKEN_HASH, TOKEN_ZERO, TOKEN_QMARK, TOKEN_SLASH, TOKEN_GROUP, TOKEN_SCALE, TOKEN_COMMA, TOKEN_BREAK,
  TOKEN_TEXT, TOKEN_PLUS, TOKEN_MINUS, TOKEN_POINT, TOKEN_SPACE, TOKEN_PERCENT, TOKEN_DIGIT, TOKEN_CALENDAR,
  TOKEN_ERROR, TOKEN_DATETIME, TOKEN_DURATION, TOKEN_CONDITION, TOKEN_DBNUM, TOKEN_NATNUM, TOKEN_LOCALE, TOKEN_COLOR,
  TOKEN_MODIFIER, TOKEN_AMPM, TOKEN_ESCAPED, TOKEN_STRING, TOKEN_SKIP, TOKEN_EXP, TOKEN_FILL, TOKEN_PAREN, TOKEN_CHAR,
  TOKEN_CURRENCY
} from './constants.ts';

import { dateToSerial as handleDates } from './serialDate.ts';
export { dateToSerial, dateFromSerial } from './serialDate.ts';

export type { LocaleData, LocalFormat, LocaleToken, MonthNames, DayNames } from './locale.ts';

export type { ParseDataBool, ParseDataNum, ParseValueOptions } from './parseValue/types.ts';
export { parseNumber } from './parseValue/parseNumber.ts';
export { parseDate } from './parseValue/parseDate.ts';
export { parseTime } from './parseValue/parseTime.ts';
export { parseBool } from './parseValue/parseBool.ts';
export { parseValue } from './parseValue/parseValue.ts';

import { formatColor as fmtColor, formatValue as fmtValue } from './formatNumber.ts';
import { info, dateInfo, isDate, isPercent, isText } from './formatInfo.ts';
import type { FormatDateInfo, FormatInfo } from './types.ts';
import { prepareFormatterData } from './prepareFormatterData.ts';
import type { LocaleData } from './locale.ts';

export { tokenize } from './tokenize.ts';
export { getFormatFromId } from './getFormatFromId.ts';

/**
 * Formats a value as a string and returns the result.
 *
 * - Dates are normalized to spreadsheet style serial dates and then formatted.
 * - Booleans are emitted as uppercase `TRUE` or `FALSE` by default, but will
 *   be subject to locale (see {@link LocaleData}).
 * - `null` and `undefined` will return an empty string `""`.
 * - Any non number values will be stringified and passed through the text section of the format pattern.
 * - `NaN`s and `Infinite`s will use the corresponding strings from the active locale.
 *
 * @param pattern - A format pattern in the ECMA-376 number format.
 * @param value - The value to format.
 * @param [options={}]  Formatter options

 * @returns A formatted value
 */
export function format (
  pattern: string,
  value: any,
  options: Partial<FormatOptions> = {}
): string {
  const opts: FormatOptions = Object.assign({}, defaultOptions, options);
  const data = prepareFormatterData(pattern, opts.throws, opts.limitPatternLength);
  const val = handleDates(value, opts) ?? value;
  return fmtValue(val, data, opts);
}

/**
 * Find the color appropriate to a value as dictated by a format pattern.
 *
 * If the pattern defines colors, this function will emit the color appropriate
 * to the value. If no colors were specified this function returns `undefined`.
 *
 * ```js
 * const color = formatColor("[green]#,##0;[red]-#,##0", -10);
 * console.log(color); // "red"
 * const color = formatColor("[green]#,##0;-#,##0", -10);
 * console.log(color); // undefined
 * ```
 *
 * @param pattern - A format pattern in the ECMA-376 number format.
 * @param value - The value to format.
 * @param [options={}] Formatter options
 * @param [options.throws=true]
 *    Should the formatter throw an error if a provided pattern is invalid.
 *    If false, a formatter will be constructed which instead outputs an error
 *    string (see _invalid_ in {@link FormatOptions}).
 *    `true` by default.
 * @param [options.limitPatternLength=false] Treat patterns longer than 255 UTF-16 code units as invalid.
 * @param [options.ignoreTimezone=false]
 *    Normally when date objects are used with the formatter, time zone is taken
 *    into account. This makes the formatter ignore the timezone offset.
 *    `false` by default.
 * @param [options.indexColors=true]
 *    When indexed color modifiers are used (`[Color 1]`) the formatter will
 *    convert the index into the corresponding hex color of the default palette.
 *    When this option is set to false, the number will instead by emitted
 *    allowing you to index against a custom palette.
 *    `true` by default.
 * @returns
 *    A string color value as described by the pattern or a number if the
 *    indexColors option has been set to false.
 */
export function formatColor (
  pattern: string,
  value: any,
  options?: {
    throws?: boolean;
    limitPatternLength?: boolean;
    ignoreTimezone?: boolean;
    indexColors?: boolean;
  }
): string | number | undefined {
  const opts = Object.assign({}, defaultOptions, options);
  const data = prepareFormatterData(pattern, opts.throws, opts.limitPatternLength);
  const val = handleDates(value, opts) ?? value;
  return fmtColor(val, data, opts);
}

/**
 * Determine if a given format pattern is a date pattern.
 *
 * The pattern is considered a date pattern if any of its sections (`"a;b;c;d"`)
 * contains a date operator (such as `Y` or `H`). Each section is restricted to be
 * _either_ a number or date format.
 *
 * @param pattern A format pattern in the ECMA-376 number format.
 * @returns True if the specified pattern is a date pattern, False otherwise.
 */
export function isDateFormat (pattern: string): boolean {
  const data = prepareFormatterData(pattern, false);
  return isDate(data.partitions);
}

/**
 * Determine if a given format pattern is a percentage pattern.
 *
 * The pattern is considered a percentage pattern if any of its sections (`"a;b;c;d"`)
 * contains an unescaped percentage symbol.
 *
 * @param pattern A format pattern in the ECMA-376 number format.
 * @returns True if the specified pattern is a percent pattern, False otherwise.
 */
export function isPercentFormat (pattern: string): boolean {
  const data = prepareFormatterData(pattern, false);
  return isPercent(data.partitions);
}

/**
 * Determine if a given format pattern is a text only pattern.
 *
 * The pattern is considered text only if its definition is composed of a single
 * section that includes that text symbol (`@`).
 *
 * For example `@` or `@" USD"` are text patterns but `#;@` is not.
 *
 * @param pattern A format pattern in the ECMA-376 number format.
 * @returns True if the specified pattern is a text pattern, False otherwise.
 */
export function isTextFormat (pattern: string): boolean {
  const data = prepareFormatterData(pattern, false);
  return isText(data.partitions);
}

/**
 * Determine if a given format pattern is valid.
 *
 * @param pattern A format pattern in the ECMA-376 number format.
 * @param [options={}] Validation options.
 * @param [options.limitPatternLength=false] Treat patterns longer than 255 UTF-16 code units as invalid.
 * @returns True if the specified pattern is valid, False otherwise.
 */
export function isValidFormat (pattern: string, options: { limitPatternLength?: boolean } = {}): boolean {
  try {
    prepareFormatterData(pattern, true, options.limitPatternLength);
    return true;
  }
  catch (err) {
    return false;
  }
}

/**
 * Returns an object detailing the properties and internals of a format parsed
 * format pattern.
 *
 * Note that output will always be a format info, even in the case where the
 * format pattern is invalid and would cause the formatter to throw.
 *
 * @param pattern A format pattern in the ECMA-376 number format.
 * @param l10n The locale to use as either a BCP 47 string tag of the locale, an Excel locale code, or a locale data record.
 * @returns An object of format properties.
 */
export function getFormatInfo (pattern: string, l10n?: LocaleData | string | number): FormatInfo {
  const data = prepareFormatterData(pattern, false);
  return info(data.partitions, l10n);
}

/**
 * Gets information about how date codes are used in a format string.
 *
 * Note that output will always be a format info, even in the case where the
 * format pattern is invalid and would cause the formatter to throw.
 *
 * @param pattern A format pattern in the ECMA-376 number format.
 * @returns An object of format date properties.
 */
export function getFormatDateInfo (pattern: string): FormatDateInfo {
  const data = prepareFormatterData(pattern, false);
  return dateInfo(data.partitions);
}
