import { fromDayNumber, isDate, toDayNumber } from "./dates";
import { isTree, type Tree } from "./trees";

// There is no server to look a tree up on, so a passport link carries the tree itself. It goes behind
// the # of the address, which browsers do not send to the site. Short links make simpler QR codes,
// so the record is a plain list, dates are day numbers, and only the last waterings are included.

const FORMAT = 1;
export const WATERINGS_IN_LINK = 10;

export type Passport = { tree: Tree; made: string };

export function encodePassport(tree: Tree, made: string): string {
  const record = [
    FORMAT,
    toDayNumber(made),
    tree.name,
    tree.species,
    toDayNumber(tree.planted),
    tree.interval,
    Number(tree.lat.toFixed(5)),
    Number(tree.lng.toFixed(5)),
    ...tree.waterings.slice(-WATERINGS_IN_LINK).map(toDayNumber),
  ];
  const bytes = new TextEncoder().encode(JSON.stringify(record));
  const base64 = btoa(String.fromCharCode(...bytes));
  return base64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** The link to a passport, written afresh. The one it was opened with can be too long for a QR code. */
export function passportLink(page: string, { tree, made }: Passport): string {
  const url = new URL(page);
  url.search = "";
  url.hash = encodePassport(tree, made);
  return url.href;
}

/** Read a link. Anyone can edit one, so anything unexpected in it gives null. */
export function decodePassport(text: string): Passport | null {
  try {
    const base64 = text.replaceAll("-", "+").replaceAll("_", "/");
    const bytes = Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));
    const record: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!Array.isArray(record) || record.length > 8 + WATERINGS_IN_LINK) return null;
    const [format, made, name, species, planted, interval, lat, lng, ...waterings] = record;
    // Arithmetic counts null and an empty text as 0, which would show as 1 January 1970.
    if (![made, planted, ...waterings].every(Number.isInteger)) return null;
    const tree = {
      id: "passport",
      name,
      species,
      planted: fromDayNumber(planted),
      interval,
      lat,
      lng,
      waterings: waterings.map(fromDayNumber),
    };
    const passport = { tree, made: fromDayNumber(made) };
    return format === FORMAT && isDate(passport.made) && isTree(tree) ? passport : null;
  } catch {
    return null;
  }
}
