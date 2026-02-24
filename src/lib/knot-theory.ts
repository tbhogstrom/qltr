/**
 * Knot Theory Invariants
 *
 * Computes writhe, linking number, and simplified Kauffman bracket
 * for link diagrams represented by Double Wedding Ring crossings
 */

import type { Crossing, Ring } from './dwr-geometry';

/**
 * Compute the writhe of a link diagram
 * Writhe = signed sum of crossings (+1 for right-handed, -1 for left-handed)
 *
 * For our DWR encoding, we use a simplified version:
 * +1 if ring1 is over, -1 if ring2 is over
 */
export function computeWrithe(crossings: Crossing[]): number {
  let writhe = 0;
  for (const crossing of crossings) {
    writhe += crossing.isRing1Over ? 1 : -1;
  }
  return writhe;
}

/**
 * Compute the linking number between two specific rings
 * Linking number = (sum of signed crossings between the two rings) / 2
 */
export function computeLinkingNumber(
  ring1Id: number,
  ring2Id: number,
  crossings: Crossing[]
): number {
  let sum = 0;

  for (const crossing of crossings) {
    const involvesRing1 = crossing.ring1Id === ring1Id || crossing.ring2Id === ring1Id;
    const involvesRing2 = crossing.ring1Id === ring2Id || crossing.ring2Id === ring2Id;

    if (involvesRing1 && involvesRing2) {
      // Determine the sign based on which ring is over
      if (crossing.ring1Id === ring1Id) {
        sum += crossing.isRing1Over ? 1 : -1;
      } else {
        sum += crossing.isRing1Over ? -1 : 1;
      }
    }
  }

  return sum / 2;
}

/**
 * Compute all pairwise linking numbers
 * Returns a map from "ring1Id,ring2Id" to linking number
 */
export function computeAllLinkingNumbers(
  rings: Ring[],
  crossings: Crossing[]
): Map<string, number> {
  const linkingNumbers = new Map<string, number>();

  for (let i = 0; i < rings.length; i++) {
    for (let j = i + 1; j < rings.length; j++) {
      const ln = computeLinkingNumber(rings[i].id, rings[j].id, crossings);
      if (ln !== 0) {
        linkingNumbers.set(`${rings[i].id},${rings[j].id}`, ln);
      }
    }
  }

  return linkingNumbers;
}

/**
 * Simplified Kauffman bracket polynomial computation
 * For small links, compute the bracket <L> using the skein relation:
 *
 * <unknot> = 1
 * <L ∪ unknot> = (-A^2 - A^-2) <L>
 * <crossing> = A <A-smoothing> + A^-1 <B-smoothing>
 *
 * This is a simplified version for demonstration purposes
 */
export interface Polynomial {
  terms: Map<number, number>; // exponent -> coefficient
}

export function createPolynomial(terms: [number, number][]): Polynomial {
  const poly: Polynomial = { terms: new Map() };
  for (const [exp, coeff] of terms) {
    poly.terms.set(exp, coeff);
  }
  return poly;
}

export function polynomialToString(poly: Polynomial): string {
  if (poly.terms.size === 0) return '0';

  const terms: string[] = [];
  const exponents = Array.from(poly.terms.keys()).sort((a, b) => b - a);

  for (const exp of exponents) {
    const coeff = poly.terms.get(exp) || 0;
    if (coeff === 0) continue;

    let term = '';
    if (coeff !== 1 || exp === 0) {
      term += coeff > 0 && terms.length > 0 ? '+' : '';
      term += coeff.toString();
    }

    if (exp !== 0) {
      term += 'A';
      if (exp !== 1) {
        term += `^${exp}`;
      }
    }

    terms.push(term);
  }

  return terms.join(' ') || '0';
}

/**
 * Compute a very simplified "bracket-like" invariant
 * For small DWR patterns (< 8 crossings)
 * This is a placeholder - a full Kauffman bracket implementation is complex
 */
export function computeSimplifiedBracket(crossings: Crossing[]): Polynomial {
  // For demonstration: return a polynomial based on crossing count and writhe
  const n = crossings.length;
  const w = computeWrithe(crossings);

  // Simplified formula: A^w + (number of crossings)
  return createPolynomial([[w, 1], [0, n]]);
}

/**
 * Detect potential Reidemeister II moves
 * Returns pairs of crossing indices that could be flipped together
 * without changing the link topology
 */
export function detectReidemeisterII(crossings: Crossing[]): [number, number][] {
  const pairs: [number, number][] = [];

  for (let i = 0; i < crossings.length; i++) {
    for (let j = i + 1; j < crossings.length; j++) {
      const c1 = crossings[i];
      const c2 = crossings[j];

      // Reidemeister II: two crossings between the same pair of rings
      const sameRings =
        (c1.ring1Id === c2.ring1Id && c1.ring2Id === c2.ring2Id) ||
        (c1.ring1Id === c2.ring2Id && c1.ring2Id === c2.ring1Id);

      if (sameRings) {
        pairs.push([i, j]);
      }
    }
  }

  return pairs;
}
