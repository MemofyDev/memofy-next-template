/** Validasi bentuk input dari jaringan. Aturan bisnis tetap di domain. */
export class BadInput extends Error {}

export type Parser<T = unknown> = (value: unknown) => T;

const check = (ok: boolean) => {
  if (!ok) throw new BadInput('Input tidak valid.');
};

export const str: Parser<string> = (v) => {
  check(typeof v === 'string' && v.length <= 800_000);
  return v as string;
};
export const bool: Parser<boolean> = (v) => {
  check(typeof v === 'boolean');
  return v as boolean;
};
export const int: Parser<number> = (v) => {
  check(Number.isSafeInteger(v) && (v as number) >= 0);
  return v as number;
};
export const oneOf =
  <const T extends readonly string[]>(options: T): Parser<T[number]> =>
  (v) => {
    check(options.includes(v as string));
    return v as T[number];
  };
export const arr =
  <T>(item: Parser<T>): Parser<T[]> =>
  (v) => {
    check(Array.isArray(v) && v.length <= 1000);
    return (v as unknown[]).map(item);
  };
/** JSON mengubah argumen undefined menjadi null. */
export const optional =
  <T>(item: Parser<T>): Parser<T | undefined> =>
  (v) =>
    v === null || v === undefined ? undefined : item(v);
/** Hanya field yang terdaftar yang diteruskan. */
export const obj =
  <S extends Record<string, Parser>>(shape: S): Parser<{[K in keyof S]: ReturnType<S[K]>}> =>
  (v) => {
    check(typeof v === 'object' && v !== null && !Array.isArray(v));
    return Object.fromEntries(Object.entries(shape).map(([k, parse]) => [k, parse((v as Record<string, unknown>)[k])])) as {
      [K in keyof S]: ReturnType<S[K]>;
    };
  };
