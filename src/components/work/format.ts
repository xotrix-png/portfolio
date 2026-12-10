import type { Case } from "@/content/cases";

export function pad2(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

export function sortCases(list: readonly Case[]) {
  return [...list].sort((a, b) => a.order - b.order);
}

/** Live site wins. Both empty → the row is not a link. */
export function caseTarget(item: Case) {
  return item.live ?? item.behance;
}

/** Copy ships with "(03)". The live count replaces that token. */
export function withCount(text: string, count: number) {
  return text.replace("(03)", `(${pad2(count)})`);
}
