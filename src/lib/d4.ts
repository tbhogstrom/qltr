/**
 * D₄ Group Operations on 3×3 Grid
 *
 * The dihedral group D₄ has 8 elements: 4 rotations + 4 reflections
 * Applied to a 3×3 grid (9 cells, row-major order):
 *
 * Grid layout:
 *   0 1 2
 *   3 4 5
 *   6 7 8
 */

export type Block = boolean[]; // length 9, row-major order

/**
 * D₄ transformation index mappings
 * Each maps old index → new index under the transformation
 */
export const TRANSFORMS = {
  identity:   [0, 1, 2, 3, 4, 5, 6, 7, 8],  // e
  rot90:      [6, 3, 0, 7, 4, 1, 8, 5, 2],  // r (90° clockwise)
  rot180:     [8, 7, 6, 5, 4, 3, 2, 1, 0],  // r²
  rot270:     [2, 5, 8, 1, 4, 7, 0, 3, 6],  // r³
  flipH:      [2, 1, 0, 5, 4, 3, 8, 7, 6],  // s (horizontal flip)
  flipV:      [6, 7, 8, 3, 4, 5, 0, 1, 2],  // sr² (vertical flip)
  flipDiag:   [0, 3, 6, 1, 4, 7, 2, 5, 8],  // sr³ (main diagonal flip)
  flipAnti:   [8, 5, 2, 7, 4, 1, 6, 3, 0],  // sr (anti-diagonal flip)
} as const;

export const TRANSFORM_NAMES = [
  'identity', 'rot90', 'rot180', 'rot270',
  'flipH', 'flipV', 'flipDiag', 'flipAnti'
] as const;

export const ALL_TRANSFORMS = [
  TRANSFORMS.identity,
  TRANSFORMS.rot90,
  TRANSFORMS.rot180,
  TRANSFORMS.rot270,
  TRANSFORMS.flipH,
  TRANSFORMS.flipV,
  TRANSFORMS.flipDiag,
  TRANSFORMS.flipAnti,
];

/**
 * Apply a transformation to a block
 */
export function applyTransform(block: Block, transform: readonly number[]): Block {
  if (block.length !== 9) {
    throw new Error('Block must have exactly 9 cells');
  }
  return transform.map(i => block[i]);
}

/**
 * Get all 8 D₄ transformations of a block
 */
export function getAllTransforms(block: Block): Block[] {
  return ALL_TRANSFORMS.map(t => applyTransform(block, t));
}

/**
 * Convert block to canonical string representation
 * Used for comparison and hashing
 */
export function blockToString(block: Block): string {
  return block.map(b => b ? '1' : '0').join('');
}

/**
 * Parse a string back to a block
 */
export function stringToBlock(s: string): Block {
  if (s.length !== 9) {
    throw new Error('String must have exactly 9 characters');
  }
  return s.split('').map(c => c === '1');
}

/**
 * Find the lexicographically smallest representation under D₄
 * This is the "canonical form" of the block
 */
export function canonicalize(block: Block): Block {
  const transforms = getAllTransforms(block);
  const strings = transforms.map(blockToString);
  const minString = strings.reduce((min, s) => s < min ? s : min);
  return stringToBlock(minString);
}

/**
 * Get the canonical form as a string
 */
export function canonicalString(block: Block): string {
  return blockToString(canonicalize(block));
}

/**
 * Check if two blocks are equivalent under D₄
 */
export function areEquivalent(block1: Block, block2: Block): boolean {
  return canonicalString(block1) === canonicalString(block2);
}

/**
 * Get the orbit size (number of distinct orientations) of a block under D₄
 * Some blocks have symmetries, so their orbit size < 8
 */
export function orbitSize(block: Block): number {
  const transforms = getAllTransforms(block);
  const uniqueStrings = new Set(transforms.map(blockToString));
  return uniqueStrings.size;
}

/**
 * Create a block from a binary integer (0-511)
 */
export function intToBlock(n: number): Block {
  if (n < 0 || n > 511) {
    throw new Error('Integer must be in range [0, 511]');
  }
  const bits: Block = [];
  for (let i = 0; i < 9; i++) {
    bits.push((n & (1 << i)) !== 0);
  }
  return bits;
}

/**
 * Convert a block to a binary integer (0-511)
 */
export function blockToInt(block: Block): number {
  let n = 0;
  for (let i = 0; i < 9; i++) {
    if (block[i]) {
      n |= (1 << i);
    }
  }
  return n;
}
