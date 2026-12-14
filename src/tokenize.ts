import { TOKEN_GROUP, TOKEN_SCALE, TOKEN_COMMA, TOKEN_CHAR } from './constants.ts';
import { defaultLocale } from './locale.ts';
import { getTokenHandlers } from './tokenHandlers.ts';
import type { Token, TokenType } from './types.ts';

const CODE_QMRK = 63;
const CODE_HASH = 35;
const CODE_ZERO = 48;
const CODE_NINE = 57;
const isNumOp = (char: string) => {
  const c = (char || '\0').charCodeAt(0);
  return (c === CODE_QMRK || c === CODE_HASH || (c >= CODE_ZERO && c <= CODE_NINE));
};

export function lexer (pattern: string, handlers: [ TokenType, RegExp, number ][]): Token[] {
  let i = 0;
  const tokens: Token[] = [];
  // commas that are switched to GROUP if we hit a num token
  const unresolvedCommas: Token[] = [];
  // commas directly preceding decimals, which are resolved once the run of
  // decimals has ended: "0,.0" scales, but "0,.0 0" does not
  const decimalCommas: Token[] = [];
  let inDecimals = false;
  while (i < pattern.length) {
    const curr = pattern.slice(i);
    let step = 0;
    // A comma is context sensitive and needs to be handled as a special case.
    // This needs to happen in the tokenizer because to be able to re-localize
    // the pattern we'll need to know what each comma means.
    const mComma = /^(,+)(.)?/.exec(curr);
    if (mComma) {
      // comma depends on what it follows, and what follows it
      const raw = mComma[1];
      step = raw.length;
      const lookBehind = pattern[i - 1] || '';
      const lookAhead = mComma[2] || '';
      // only a comma following a num token (0-9, '#', or '?') or a '.' is an operator
      if (isNumOp(lookBehind) || lookBehind === '.') {
        if (isNumOp(lookAhead)) {
          // a comma directly followed by a num token is a GROUP op. Outside of
          // the integer it is ignored: "0.,0" is the same as "0.0"
          tokens.push({ type: TOKEN_GROUP, value: ',', raw });
        }
        else {
          // this token will be set to scale, but switched to group if we hit a
          // num token later on in the pattern. As it won't be between digits,
          // the group is ignored: "0, .0" is the same as "0 .0"
          const t: Token = { type: TOKEN_SCALE, value: ',', raw };
          tokens.push(t);
          if (lookAhead === '.') {
            decimalCommas.push(t);
          }
          else {
            unresolvedCommas.push(t);
          }
        }
      }
      else {
        tokens.push({ type: TOKEN_COMMA, value: ',', raw });
      }
    }
    // all other symbols are matched using
    else {
      let token: Token | undefined;
      for (const [ type, expr, group ] of handlers) {
        const m = expr.exec(curr);
        if (m) {
          token = { type, value: m[group || 0], raw: m[0] };
          tokens.push(token);
          step = m[0].length;
          break;
        }
      }
      const isNum = !!token && isNumOp(token.raw);
      // if we just matched a break, then deal with any unresolved commas
      if (token?.raw === ';') {
        unresolvedCommas.length = 0;
        decimalCommas.length = 0;
        inDecimals = false;
      }
      else if (decimalCommas.length) {
        if (!inDecimals && token?.raw === '.') {
          inDecimals = true;
        }
        else if (!(inDecimals && isNum)) {
          // the run of decimals has ended, any further num tokens unscale it
          unresolvedCommas.push(...decimalCommas);
          decimalCommas.length = 0;
          inDecimals = false;
        }
      }
      // if we just matched a num operator, then deal with any unresolved commas
      if (isNum && unresolvedCommas.length) {
        unresolvedCommas.forEach(d => (d.type = TOKEN_GROUP));
        unresolvedCommas.length = 0;
      }
    }
    if (!step) {
      const raw = curr[0];
      step = 1;
      tokens.push({ type: TOKEN_CHAR, value: raw, raw });
    }
    i += step;
  }
  return tokens;
}

/**
 * Breaks a format pattern string into a list of tokens.
 *
 * The returned output will be an array of objects representing the tokens:
 *
 * ```js
 * [
 *   { type: TOKEN_ZERO, value: '0', raw: '0' },
 *   { type: TOKEN_POINT, value: '.', raw: '.' },
 *   { type: TOKEN_ZERO, value: '0', raw: '0' },
 *   { type: TOKEN_PERCENT, value: '%', raw: '%' }
 * ]
 * ```
 *
 * @param pattern The format pattern
 * @returns A list of tokens
 */
export function tokenize (pattern: string): Token[] {
  return lexer(pattern, getTokenHandlers(defaultLocale));
}
