import type { LocaleData } from './locale.ts';
import { getExponent, getSignificand } from './numberProps.ts';
import numdec from './numdec.ts';
import { round } from './round.ts';
import { MIN_NORMAL } from './dec15.ts';

const fixLocale = (s: string, l10n: LocaleData): string => {
  return s.replace(/\./, l10n.decimal);
};

const getExp = (
  n: number,
  exp: number,
  l10n: LocaleData,
  width: number
): [ string, string, string, string, number ] => {
  let m: number;
  if (n === 1) {
    m = n;
  }
  else {
    // the mantissa gets what is left of the width after the lead digit, the point,
    // and the exponent ("E+" and two or three digits): 5 decimals at 11 characters.
    // Excel already reserves three exponent digits from ±99 on, not ±100.
    const expDigits = Math.abs(exp) >= 99 ? 3 : 2;
    m = round(n, Math.max(0, width - 4 - expDigits));
  }
  // rounding the mantissa may carry it to 10 (9.999997 -> 10)
  if (m >= 10) {
    m = 1;
    exp++;
  }
  const x = Math.abs(exp);
  return [
    fixLocale(m + '', l10n),
    l10n.exponent,
    exp < 0 ? l10n.negative : l10n.positive,
    x < 10 ? '0' : '',
    x
  ];
};

export function general (
  ret: (string | number)[],
  value: number | string,
  l10n: LocaleData,
  width = 11
) {
  if (typeof value === 'string') {
    // special case for: [<-25]General;[>25]General;General;General
    ret.push(value);
  }
  else {
    const int = value | 0;
    // Excel writes a subnormal number as 0
    if (Math.abs(value) < MIN_NORMAL) {
      ret.push(0);
    }
    else if (value === int && String(Math.abs(int)).length <= width) {
      ret.push(Math.abs(int));
    }
    else {
      const v = Math.abs(value);
      let exp = getExponent(v);
      let n = getSignificand(v, exp);
      if (n === 10) {
        n = 1;
        exp++;
      }

      // The application shall attempt to display the full number
      // up to 11 digits (inc. decimal point). The width option sets that limit.
      const num_dig = numdec(v);
      // significant digits that fit in "0.000ddd" vs. "d.ddE-04"
      const fixedSig = width - 1 + exp;
      if (exp >= -4 && exp <= -1 && num_dig.total > width && fixedSig >= Math.max(1, width - 5)) {
        const o = v.toPrecision(fixedSig).replace(/\.?0+$/, '');
        ret.push(fixLocale(o, l10n));
      }
      else if (exp === width - 1) {
        // as many integer digits as the width leave no room for decimals: round to an integer
        const r = Math.round(v);
        if (r < 10 ** width) {
          ret.push(r);
        }
        else {
          ret.push(...getExp(1, width, l10n, width));
        }
      }
      else if (exp <= width - 2 && exp >= -9) {
        if (num_dig.total <= width) {
          const o = round(v, width - 2).toFixed(num_dig.frac);
          ret.push(fixLocale(o, l10n));
        }
        else if (exp === width - 2) {
          ret.push(Math.round(v));
        }
        else if (exp >= 0 && exp < width - 2) {
          ret.push(fixLocale(String(round(v, width - 2 - exp)), l10n));
        }
        else {
          ret.push(...getExp(n, exp, l10n, width));
        }
      }
      else if (num_dig.total > width) {
        ret.push(...getExp(n, exp, l10n, width));
      }
      else {
        ret.push(fixLocale(round(v, width - 2).toFixed(num_dig.frac), l10n));
      }
    }
  }

  return ret;
}
