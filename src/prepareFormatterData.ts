import { MAX_CACHED_PATTERNS, TOKEN_ERROR } from './constants.ts';
import { createPartition } from './createPartition.ts';
import { LRUCache } from './lruCache.ts';
import { parsePattern } from './parsePattern.ts';
import type { FormatDateInfo, FormatInfo, PatternParseData } from './types.ts';

export type CacheData = PatternParseData & { dateInfo?: FormatDateInfo, info?: FormatInfo };

const _parseDataCache = new LRUCache<string, CacheData>(MAX_CACHED_PATTERNS);

/**
 * Parse a format pattern, caching the result so each pattern is only parsed once.
 *
 * If the pattern is invalid, this either throws or returns error partitions
 * that format every value as an error. Error results are not cached.
 *
 * @internal
 * @param pattern A format pattern in the ECMA-376 number format. An empty pattern is treated as `General`.
 * @param [shouldThrow=false] Throw an error if the pattern is invalid.
 * @param [limitPatternLength=false] Apply the 255-code-unit limit before consulting the cache.
 * @returns The parsed pattern data.
 */
export function prepareFormatterData (pattern: string, shouldThrow = false, limitPatternLength = false): CacheData {
  if (!pattern) {
    pattern = 'General';
  }

  try {
    if (limitPatternLength && pattern.length > 255) {
      throw new Error('Format pattern exceeds 255 characters');
    }
    const cached = _parseDataCache.get(pattern);
    if (cached) {
      return cached;
    }
    const data = parsePattern(pattern);
    _parseDataCache.set(pattern, data);
    return data;
  }
  catch (err) {
    if (shouldThrow) {
      throw err;
    }
    const message = err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Unknown error';
    const errPart = createPartition([ { type: TOKEN_ERROR } ]);
    errPart.error = true;
    return {
      pattern,
      partitions: [ errPart, errPart, errPart, errPart ],
      error: message,
      locale: undefined
    };
  }
}
