const NBSP = "\u00A0";
const NB_HYPHEN = "\u2011";

/**
 * Short Russian words that should not hang at the end of a line.
 * One–three letters, plus the usual longer prepositions.
 */
const SHORT =
  "а|и|в|во|с|со|к|ко|о|об|обо|у|на|по|за|не|ни|от|до|из|без|для|при|про|над|под|но|да|или|же|ли|бы|то|я";

/** Non-breaking hyphen inside “e-commerce”, both cases. */
export function ecommerceHyphen(input: string): string {
  return input.replace(/e-commerce/gi, (word) => word.replace("-", NB_HYPHEN));
}

/** NBSP after short words, and a non-breaking hyphen in “e-commerce”. */
export function ruTypograf(input: string): string {
  const hyphenated = ecommerceHyphen(input);
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${SHORT})[ \\t]+`, "giu");
  return hyphenated.replace(re, (_full, pre: string, word: string) => {
    return `${pre}${word}${NBSP}`;
  });
}

function mapStrings<T>(value: T, fn: (input: string) => string): T {
  if (typeof value === "string") return fn(value) as T;
  if (Array.isArray(value)) {
    return value.map((item) => mapStrings(item, fn)) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      out[key] = mapStrings(item, fn);
    }
    return out as T;
  }
  return value;
}

export function ecommerceHyphenDeep<T>(value: T): T {
  return mapStrings(value, ecommerceHyphen);
}

export function ruTypografDeep<T>(value: T): T {
  return mapStrings(value, ruTypograf);
}

export function localize<T extends { en: unknown; ru: unknown }>(copy: T): T {
  return {
    ...copy,
    en: ecommerceHyphenDeep(copy.en),
    ru: ruTypografDeep(copy.ru),
  };
}
