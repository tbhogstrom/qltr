/**
 * Codebook Generation and Base-102 Encoding
 *
 * Enumerates all 102 distinct 3×3 blocks under D₄ symmetry using Burnside's lemma.
 * Provides base-102 encoding for converting arbitrary byte sequences to block sequences.
 */

import {
  type Block,
  canonicalString,
  stringToBlock,
  intToBlock,
  blockToString,
  applyTransform,
  ALL_TRANSFORMS,
} from './d4';

export interface Codebook {
  /** Array of 102 canonical blocks (index → block) */
  canonical: Block[];
  /** Map from canonical string → index for fast lookup */
  lookup: Map<string, number>;
  /** Map from any orientation string → canonical index */
  reverseOrientations: Map<string, number>;
}

/**
 * Build the complete codebook of 102 distinct blocks
 * Uses Burnside's lemma: enumerate all 512 blocks, canonicalize, collect unique
 */
export function buildCodebook(): Codebook {
  const canonicalSet = new Set<string>();
  const canonical: Block[] = [];
  const lookup = new Map<string, number>();
  const reverseOrientations = new Map<string, number>();

  // Enumerate all 2^9 = 512 possible blocks
  for (let i = 0; i < 512; i++) {
    const block = intToBlock(i);
    const canonForm = canonicalString(block);

    if (!canonicalSet.has(canonForm)) {
      // New canonical form found
      const index = canonical.length;
      canonicalSet.add(canonForm);
      canonical.push(stringToBlock(canonForm));
      lookup.set(canonForm, index);

      // Also map all 8 orientations to this canonical index
      const allOrientations = ALL_TRANSFORMS.map(t =>
        blockToString(applyTransform(stringToBlock(canonForm), t))
      );
      for (const orientation of allOrientations) {
        reverseOrientations.set(orientation, index);
      }
    }
  }

  // Verify we got exactly 102 blocks (Burnside's lemma prediction)
  if (canonical.length !== 102) {
    console.warn(`Expected 102 canonical blocks, got ${canonical.length}`);
  }

  return { canonical, lookup, reverseOrientations };
}

/**
 * Convert a byte array to base-102 digits
 * Uses arbitrary-precision arithmetic for large numbers
 */
export function base102Encode(bytes: Uint8Array): number[] {
  if (bytes.length === 0) return [];

  // Convert bytes to a big integer (base 256)
  let value = 0n;
  for (let i = 0; i < bytes.length; i++) {
    value = value * 256n + BigInt(bytes[i]);
  }

  // Convert to base 102
  const digits: number[] = [];
  if (value === 0n) {
    return [0];
  }

  while (value > 0n) {
    const digit = Number(value % 102n);
    digits.push(digit);
    value = value / 102n;
  }

  // Digits are in reverse order (least significant first)
  return digits.reverse();
}

/**
 * Convert base-102 digits back to bytes
 */
export function base102Decode(digits: number[]): Uint8Array {
  if (digits.length === 0) return new Uint8Array(0);

  // Validate digits
  for (const d of digits) {
    if (d < 0 || d >= 102 || !Number.isInteger(d)) {
      throw new Error(`Invalid base-102 digit: ${d}`);
    }
  }

  // Convert to big integer
  let value = 0n;
  for (const digit of digits) {
    value = value * 102n + BigInt(digit);
  }

  // Convert to bytes (base 256)
  if (value === 0n) {
    return new Uint8Array([0]);
  }

  const bytes: number[] = [];
  while (value > 0n) {
    bytes.push(Number(value % 256n));
    value = value / 256n;
  }

  // Bytes are in reverse order
  return new Uint8Array(bytes.reverse());
}

/**
 * Encode a text message into a sequence of block indices
 */
export function encodeMessage(text: string, codebook: Codebook): number[] {
  // Convert text to UTF-8 bytes
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);

  // Convert bytes to base-102 digits (block indices)
  return base102Encode(bytes);
}

/**
 * Decode a sequence of block indices back to text
 */
export function decodeMessage(blockIndices: number[], codebook: Codebook): string {
  // Convert block indices to bytes
  const bytes = base102Decode(blockIndices);

  // Convert bytes to UTF-8 text
  const decoder = new TextDecoder();
  return decoder.decode(bytes);
}

/**
 * Get the block for a given index
 */
export function getBlock(index: number, codebook: Codebook): Block {
  if (index < 0 || index >= codebook.canonical.length) {
    throw new Error(`Block index ${index} out of range [0, ${codebook.canonical.length - 1}]`);
  }
  return codebook.canonical[index];
}

/**
 * Find the canonical index for any block (in any orientation)
 */
export function findBlockIndex(block: Block, codebook: Codebook): number | undefined {
  const blockStr = blockToString(block);
  return codebook.reverseOrientations.get(blockStr);
}
