import { TOKEN_BREAK, TOKEN_ERROR, TOKEN_MINUS } from './constants.ts';
import { createPartition } from './createPartition.ts';
import { resolveLocale } from './locale.ts';
import { parseFormatSection } from './parseFormatSection.ts';
import { tokenize } from './tokenize.ts';
import type { Partition, PatternParseData, RenderToken } from './types.ts';

const maybeAddMinus = (part: Partition): void => {
  const [ op, val ] = part.condition ?? [ '', 0 ];
  const exception = (val < 0 && (op === '<' || op === '<=' || op === '=')) ||
    (val === 0 && (op === '<'));
  if (!exception) {
    part.tokens.unshift({
      type: TOKEN_MINUS,
      volatile: true
    });
  }
};

const clonePart = (part: Partition, prefixToken?: RenderToken): Partition => {
  const r: Partial<Partition> = {};
  for (const key in part) {
    // @ts-ignore
    const val = part[key];
    // @ts-ignore
    r[key] = Array.isArray(val) ? [ ...val ] : val;
  }
  if (prefixToken && r.tokens) {
    r.tokens.unshift(prefixToken);
  }
  r.generated = true;
  return r as Partition;
};

export function parsePattern (pattern: string): PatternParseData {
  const partitions = [];
  let conditional = false;
  let l10n_override: string | undefined;
  let text_partition = null;
  let more = 0;
  let part: Partition;
  let i = 0;
  let conditions = 0;
  let tokens = tokenize(pattern);
  do {
    part = parseFormatSection(tokens);
    // Dates cannot blend with non-date tokens
    // General cannot blend with non-date tokens
    // -- This is does not match Excel 100% which
    //    seems to allow "," as a text token with General
    // -- Excel also does something strange when mixing
    //    General with dates (but that can hardly be expected to work)
    if (
      (part.date || part.general) &&
      (part.int_pattern.length || part.frac_pattern.length || part.scale !== 1 || part.text)
    ) {
      throw new Error('Illegal format');
    }
    if (part.condition) {
      conditions++;
      conditional = true;
    }
    if (part.text) {
      // only one text partition is allowed per pattern
      if (text_partition) {
        throw new Error('Unexpected partition');
      }
      text_partition = part;
    }
    if (part.locale) {
      l10n_override = resolveLocale(part.locale);
    }
    partitions.push(part);

    more = tokens[part.tokensUsed]?.type === TOKEN_BREAK ? 1 : 0;
    tokens = tokens.slice(part.tokensUsed + more);
    i++;
  }
  while (more && i < 4 && conditions < 3);

  // No more than 4 sections are allowed
  if (more) {
    throw new Error('Unexpected partition');
  }
  // Only 2 conditional statements are allowed: "1;2;else;txt"
  if (conditions > 2) {
    throw new Error('Unexpected condition');
  }
  // 3rd part must be text of neutral if it is present
  const part3 = partitions[3];
  if (part3 && (part3.int_pattern.length || part3.frac_pattern.length || part3.date)) {
    throw new Error('Unexpected partition');
  }

  if (conditional) {
    // When a pattern has a single partition which exists in the second
    // partition, We must also set the first partition to `[>0]`.
    if (!partitions[0].condition) {
      partitions[0].condition = [ '>', 0 ];
    }

    // a text part does not apply to numbers, so it is not one of the "else" partitions
    const textLast = !!text_partition && partitions.length > 1;
    if (textLast) {
      partitions.splice(partitions.indexOf(text_partition!), 1);
    }

    // conditional patterns get a volatile minus on the "else" partitions
    const numParts = partitions.length;
    if (numParts === 1 && !textLast) {
      // provide a fallback pattern if there isn't one
      partitions[1] = parseFormatSection(tokenize('General'));
      partitions[1].generated = true;
    }
    if (numParts <= 2) {
      // what happens when [<10]0;[>10]0 <=> 3 or -3?
      // => pattern is "valid" but won't match anything runtime, so errors
    }
    // 1 and 2 part conditionals
    if (numParts < 3) {
      const part1 = partitions[0];
      const part2 = partitions[1];
      // first part follows standard < <= = rules
      if (part2) {
        maybeAddMinus(part1);
      }
      else {
        part1.tokens.unshift({ type: TOKEN_MINUS, volatile: true });
      }
      // second part uses standard as well *if it has conditions*
      if (part2?.condition) {
        maybeAddMinus(part2);
      }
      else if (part2) {
        // ...else it *seems* to follow logic based on first condition
        const cond = part1.condition;
        if (
          cond && (
            cond[0] === '=' ||
            (cond[1] > 0 && (cond[0] === '>' || cond[0] === '>='))
          )
        ) {
          part2.tokens.unshift({ type: TOKEN_MINUS, volatile: true });
        }
      }
    }
    else {
      // 3 and 4 part patterns: a second part without a condition is for negative
      // numbers, as in a pattern with no conditions, and the third is for the rest
      if (!partitions[1].condition) {
        partitions[1].condition = [ '<', 0 ];
      }
      partitions.forEach(maybeAddMinus);
    }

    if (textLast) {
      partitions[3] = text_partition!;
    }
  }
  // if this is not a conditional, then we ensure we have all 4 partitions
  else {
    // if we have less than 4 partitions and one of them is .text,
    // we need to use it as the text one
    if (partitions.length < 4 && text_partition) {
      for (let pi = 0, pl = partitions.length; pi < pl; pi++) {
        if (partitions[pi] === text_partition) {
          partitions.splice(pi, 1);
        }
      }
    }
    // missing positive
    if (partitions.length < 1 && text_partition) {
      partitions[0] = parseFormatSection(tokenize('General'));
      partitions[0].generated = true;
    }
    // missing negative
    if (partitions.length < 2) {
      // the volatile minus only happens if there is a single pattern
      const volMinus: RenderToken = { type: TOKEN_MINUS, volatile: true };
      partitions.push(clonePart(partitions[0], volMinus));
    }
    // missing zero
    if (partitions.length < 3) {
      partitions.push(clonePart(partitions[0]));
    }
    // missing text
    if (partitions.length < 4) {
      if (text_partition) {
        partitions.push(text_partition);
      }
      else {
        const p = parseFormatSection(tokenize('@'));
        p.generated = true;
        partitions.push(p);
      }
    }

    partitions[0].condition = [ '>', 0 ];
    partitions[1].condition = [ '<', 0 ];
    partitions[2].condition = undefined;
  }

  return {
    pattern: pattern,
    partitions: partitions,
    locale: l10n_override
  };
}

export function parseCatch (pattern: string): PatternParseData {
  try {
    return parsePattern(pattern);
  }
  catch (err) {
    const message = err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Unkown error';
    const errPart = createPartition([ { type: TOKEN_ERROR } ]);
    errPart.error = true;
    return {
      pattern: pattern,
      partitions: [ errPart, errPart, errPart, errPart ],
      error: message,
      locale: undefined
    };
  }
}
