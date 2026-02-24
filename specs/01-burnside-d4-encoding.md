# Concept 1: Burnside/D₄ Block Encoding — Proof of Concept Spec

## Overview
Build an interactive quilt encoder/decoder that uses the 102 distinct two-color Nine-Patch (3×3) blocks — enumerated via Burnside's lemma applied to the D₄ action — as an information-dense "pixel alphabet." A message encoded as a grid of Nine-Patch blocks produces a traditional-looking quilt; a decoder recovers the message by reading block identity.

## Background Math
- A 3×3 binary grid has 2⁹ = 512 total colorings.
- The dihedral group D₄ acts on the grid by rotations (0°, 90°, 180°, 270°) and reflections (horizontal, vertical, two diagonals) — 8 symmetries total.
- Burnside's lemma: number of distinct blocks = (1/|G|) Σ |Fix(g)|
  - Fix(identity): 512
  - Fix(90° rot): 8 (cells in one orbit must match; 3×3 has 1+4+4 orbit structure → 2³ = 8)
  - Fix(180° rot): 32 (1+4 pairs+4 pairs orbits → 2⁵ = 32... wait, 3×3 has center, 4 edge pairs, 4 corner pairs = 3 orbit types: center (1), 4 edges in 2 pairs, 4 corners in 2 pairs. For 180°: center (1 free), 4 pairs of edges (4 free), 4 pairs of corners (4 free) = 2^(1+4+4) is wrong. 180° rotation: center fixed, 4 (edge,opposite-edge) pairs, 4 (corner,opposite-corner) pairs = 1 + 4 + 4 = 9 cells in 1+4+4... actually 1+2+2 = 5 orbits → 2^5 = 32)
  - Fix(270° rot): same as 90° = 8
  - Fix(horiz reflection): cells in same row pair up; middle row is fixed. For 3×3: row 1↔row3 (3 pairs), row 2 fixed (3 cells) = 3+3=6 free → 2^6 = 64
  - Fix(vert reflection): same = 64
  - Fix(diagonal reflections): 3 cells on diagonal fixed, 3 pairs off-diagonal = 3+3=6 free → 2^6 = 64 each
- Total distinct: (512+8+32+8+64+64+64+64)/8 = 816/8 = **102 distinct blocks** ✓
- Each block encodes one of 102 symbols → ~6.67 bits per block vs. 1 bit for a single pixel.

## What to Build

### Core Components

**1. D₄ Orbit Calculator**
- Function: `canonicalize(block: boolean[9]): boolean[9]`
  - Apply all 8 D₄ transformations to a 3×3 block
  - Return the lexicographically smallest representation (canonical form)
- Function: `buildCodebook(): Map<string, number>`
  - Enumerate all 512 blocks, canonicalize each, collect unique canonical forms
  - Assign index 0–101 to each unique canonical form
  - Verify exactly 102 distinct blocks

**2. Encoder**
- Input: UTF-8 text string
- Process:
  - Convert text to bytes
  - Map bytes to block indices (use modular arithmetic or a lookup table; note 102 < 128, so map pairs of bits or use base-102 encoding)
  - Suggested encoding: base-102 encoding of the byte stream
  - For each index, look up the canonical block in the codebook
- Output: 2D grid of Nine-Patch blocks (rows × cols), sized to fit the message

**3. Quilt Renderer**
- Render each Nine-Patch block as a 3×3 SVG grid of colored squares
- Two fabric colors: choose two visually distinct colors (suggest warm/cool, e.g., cream and indigo)
- Grid of blocks forms the complete quilt visualization
- Include: block index label on hover (for debugging/demo), quilt border/sashing in a third color

**4. Decoder**
- Input: click on rendered quilt OR re-enter a sequence of block indices
- Process: reverse the base-102 encoding → recover bytes → recover UTF-8 string
- Handle orientation: given a block, compute its canonical form to identify it regardless of which of the up-to-8 orientations it appears in

**5. Orientation Demo**
- Interactive panel: show one block and a button to cycle through its 8 D₄ transforms
- Highlight that all 8 (or fewer, if the block has internal symmetry) are "the same" block
- Show how many distinct orientations each block has (1, 2, 4, or 8)

### UI Layout
```
┌─────────────────────────────────────────────────────┐
│  QUILT CIPHER: Nine-Patch Block Encoding            │
├────────────────────┬────────────────────────────────┤
│ ENCODE             │ QUILT OUTPUT                   │
│ [Text input area]  │                                │
│ [Encode button]    │  [SVG quilt grid]              │
│                    │                                │
│ DECODE             │  Hover a block to see:         │
│ [Quilt grid input] │  • Block index (0–101)         │
│ [Decode button]    │  • Canonical form              │
│ [Decoded text]     │  • # of distinct orientations  │
├────────────────────┴────────────────────────────────┤
│ MATH EXPLORER: D₄ Orbit Visualizer                 │
│ [Block selector 0-101] [Show all 8 transforms]     │
│ [Mini grid showing each of the 8 transforms]       │
└─────────────────────────────────────────────────────┘
```

### Data Structures
```typescript
type Block = boolean[]; // length 9, row-major order
type Codebook = {
  canonical: Block[];         // index → canonical block
  lookup: Map<string, number>; // serialized canonical → index
};

// D₄ transformations on a 3×3 grid (index mapping)
const TRANSFORMS = {
  identity:    [0,1,2,3,4,5,6,7,8],
  rot90:       [6,3,0,7,4,1,8,5,2],
  rot180:      [8,7,6,5,4,3,2,1,0],
  rot270:      [2,5,8,1,4,7,0,3,6],
  flipH:       [2,1,0,5,4,3,8,7,6],
  flipV:       [6,7,8,3,4,5,0,1,2],
  flipDiag:    [0,3,6,1,4,7,2,5,8],
  flipAnti:    [8,5,2,7,4,1,6,3,0],
};
```

### Encoding Scheme
```
Message bytes → base-102 digits → block indices → canonical blocks → quilt
```
- Base-102 encoding: treat byte stream as a big integer, convert to base 102
- Pad to fill rectangular grid (e.g., always render as N×M where N*M ≥ number of blocks needed)
- Add a "header block" at position (0,0) encoding message length (in blocks)

## Aesthetic Constraints
- Block size in SVG: 60px × 60px (each cell: 20px × 20px)
- Sashing between blocks: 4px, color: warm gray (#8B7355)
- Outer border: 12px, same color
- Fabric colors: cream (#F5F0E8) and indigo (#2C3E7A)
- Minimum quilt: 4×4 blocks; maximum rendered: 12×12 blocks

## Stretch Goals
- Allow 4-color encoding: 102 distinct blocks under D₄ with 4 colors → enormous codebook, much higher information density
- "Quilt pattern gallery": show all 102 canonical blocks in a grid
- Visual proof of Burnside's lemma: animate the counting argument

## Files to Create
- `src/lib/d4.ts` — D₄ group operations and canonicalization
- `src/lib/codebook.ts` — Codebook generation and base-102 encoding/decoding
- `src/components/QuiltBlock.astro` — Single Nine-Patch block renderer
- `src/components/QuiltGrid.astro` — Full quilt grid renderer
- `src/pages/burnside.astro` — Main page for this concept

## Key References
- Keller & Trotter, *Applied Combinatorics*, Ch. on Pólya's Enumeration Theorem: https://appliedcombinatorics.org/book/ch_polya.html
- Background doc Section 2: Combinatorics and pattern counting under dihedral symmetry
- Roscoe & Zephyrs (2016): student taxonomy of D₄ block symmetry types
