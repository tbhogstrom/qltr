# Concept 3: Color-Permutation Encoding via Log Cabin Blocks — Proof of Concept Spec

## Overview
Build an interactive encoder that uses the Log Cabin quilt block — one of the most iconic American patterns — to hide messages in color permutations. The Log Cabin block has a fixed geometric structure (concentric rings around a central square); by permuting which fabric goes in which ring, each block encodes data. With 4 fabric colors, 4! = 24 permutations per block ≈ 4.58 bits each.

## Background Math

### The Log Cabin Block Structure
A traditional Log Cabin block consists of:
- 1 center square (traditionally red, representing the hearth)
- Concentric "logs" (strips) arranged in rings around the center
- Conventionally: half the block is light fabrics, half is dark fabrics (the diagonal split is essential to how Log Cabin quilts create their large-scale patterns)

For this encoding scheme, we use a simplified structure with **4 concentric rings** (center + 3 rings), each assigned one of 4 fabric colors:
- Ring 0: center square
- Ring 1: first surrounding ring (narrow logs)
- Ring 2: second ring
- Ring 3: outer ring

### Information Content
- 4 colors → 4! = 24 distinct permutations of color assignments to rings
- log₂(24) ≈ 4.58 bits per block
- A 6×6 grid of Log Cabin blocks → 36 blocks × 4.58 bits ≈ 165 bits ≈ 20 bytes ≈ ~20 ASCII characters or a short URL

### Encoding Scheme
```
Message → bytes → base-24 digits → permutation indices → color assignments → quilt
```
- Number permutations of [0,1,2,3] using lexicographic order (Lehmer code / factoradic numbering)
- Permutation index 0–23 → specific assignment of 4 colors to 4 rings

### Lehmer Code (Factoradic Encoding)
```
Index 0  → [0,1,2,3]  (colors in natural order)
Index 1  → [0,1,3,2]
Index 2  → [0,2,1,3]
...
Index 23 → [3,2,1,0]  (colors in reverse order)
```
This gives a bijection between {0,...,23} and all permutations of 4 colors.

### The Large-Scale Pattern Connection
Traditional Log Cabin settings arise from orienting blocks so that light/dark halves align:
- **Barn Raising**: concentric diamond rings of alternating light/dark
- **Straight Furrows**: diagonal stripes of light/dark
- **Sunshine and Shadow**: checkerboard of light/dark quadrants

In our encoding, the "light half / dark half" distinction is generalized: each ring has an independent color, but the global visual pattern still emerges from how adjacent blocks' color distributions interact. This means the encoded quilt will *look* like a traditional Log Cabin setting even as it hides a message.

## What to Build

### Core Components

**1. Permutation Codebook**
```typescript
// Generate all 24 permutations of [0,1,2,3] in lexicographic order
function generatePermutations(): number[][];
// → [[0,1,2,3],[0,1,3,2],[0,2,1,3],...,[3,2,1,0]]

// Convert integer 0–23 to permutation (Lehmer decode)
function indexToPermutation(index: number): number[];

// Convert permutation to integer 0–23 (Lehmer encode)
function permutationToIndex(perm: number[]): number;
```

**2. Base-24 Encoder/Decoder**
```typescript
// Encode UTF-8 string as sequence of base-24 digits
function textToBase24(text: string): number[];

// Decode base-24 digit sequence back to UTF-8 string  
function base24ToText(digits: number[]): string;
```

**3. Log Cabin Block Renderer (SVG)**
Each block is drawn as concentric rings using SVG rectangles:
```
┌─────────────────┐  Ring 3 (outer)
│ ┌─────────────┐ │
│ │ ┌─────────┐ │ │  Ring 2
│ │ │ ┌─────┐ │ │ │
│ │ │ │  0  │ │ │ │  Ring 0 (center)
│ │ │ └─────┘ │ │ │
│ │ └─────────┘ │ │  Ring 1
│ └─────────────┘ │
└─────────────────┘
```

The traditional Log Cabin block is NOT truly concentric squares — it's built from rectangular strips added sequentially (1 strip on right, 1 on bottom, 1 on left, 1 on top, repeat). Render authentically:
- Each "ring" consists of 4 rectangular strips (right, bottom, left, top)
- Strip width: 10px; block total: 80px × 80px
- Center square: 20px × 20px

```typescript
function renderLogCabinBlock(
  svg: SVGElement, 
  x: number, y: number,      // top-left position
  colorPerm: number[],        // which color goes on which ring [ring0, ring1, ring2, ring3]
  palette: string[]           // 4 hex color strings
): void;
```

**4. Quilt Grid Renderer**
- Render N×M grid of Log Cabin blocks
- Sashing: 3px in a neutral tone
- Include a decorative border
- Make blocks interactive: hover shows block index + permutation + color assignment

**5. Traditional Settings Generator**
Show how the encoded quilt can be "read" as a traditional setting:
- **Barn Raising setting**: rearrange blocks (without changing their color assignments) so that the outer ring colors create concentric diamond rings
- **Straight Furrows**: rearrange so diagonal stripes emerge
- This demonstrates that the *geometric* structure of Log Cabin settings is independent of *which specific colors* appear — the message is in the colors, not the geometry

**6. Encoder UI**
```
Input text → encode → display as quilt with chosen traditional setting

[Text input: "Hello World"]
[Fabric palette selector: 4 color swatches]  
[Setting: Barn Raising | Straight Furrows | Sunshine & Shadow]
[Encode button]
→ [Quilt SVG output]
→ [Click any block to see: Ring colors, Permutation index, Bit value]
```

**7. Decoder UI**
```
[Quilt display]
[Click blocks in order to decode]
OR
[Auto-decode button] → recover full message
[Decoded text output]
```

### Log Cabin Block — Detailed SVG Construction
For a block at position (bx, by) in the quilt:
```
Block size: 80px × 80px (including sashing: rendered at 83px offset)
Center square: x=30,y=30 → 20×20px, color = palette[perm[0]]

Ring 1 strips (width 10px):
  Right:  x=50,y=30 → 10×30px, color = palette[perm[1]]
  Bottom: x=20,y=60 → 40×10px, color = palette[perm[1]]
  Left:   x=20,y=20 → 10×40px, color = palette[perm[1]]
  Top:    x=20,y=20 → 50×10px, color = palette[perm[1]]
  (adjust so strips don't overlap: use rect clip or careful sizing)

Ring 2 strips (width 10px around ring 1):
  ...etc.

Ring 3 strips (outermost, width 10px):
  ...etc.
```

**Correct Log Cabin geometry** — strips are added sequentially, not as a frame:
- Right strip first (fills right side of current center)
- Bottom strip (fills bottom including new right strip corner)  
- Left strip (fills left side)
- Top strip (fills top including new left strip corner)
- This creates the characteristic offset/spiral appearance of authentic Log Cabin blocks

### Palette Options
| Name | Ring 0 | Ring 1 | Ring 2 | Ring 3 |
|------|--------|--------|--------|--------|
| Prairie | #8B1A1A (red) | #C8982A (gold) | #2C5F2E (forest) | #F2ECD8 (cream) |
| Ocean | #1A3A5C (navy) | #4A8FBF (blue) | #A8D8EA (sky) | #F0EAD6 (sand) |
| Autumn | #7D3C12 (brown) | #C0392B (red) | #E67E22 (orange) | #F9D71C (yellow) |
| Classic | #1A1A1A (black) | #8B0000 (dark red) | #D4AC0D (gold) | #FDFEFE (white) |

### Authenticity Note
A standard Log Cabin block has the center square traditionally in RED (representing the hearth/fire at the center of the home) and the logs traditionally in alternating light and dark fabrics on opposite halves. Our encoding uses 4 independently-colored rings, which is a mathematical generalization. Include a "traditional view" toggle that shows what the block *would* look like under traditional color conventions, alongside the encoded version.

## Stretch Goals
- Use 5 colors → 5! = 120 permutations per block ≈ 6.9 bits/block
- Add the "two-color symmetry" layer from Goldstine & Ellison: use color exchange (swap all color A ↔ color B) as an additional encoding dimension
- Generate a QR-code-like error correction scheme using the algebraic structure of S₄ (the symmetric group on 4 elements)
- Show the Cayley table of S₄ as a quilt (inspired by Fisher's quaternion quilt)

## Files to Create
- `src/lib/permutations.ts` — Lehmer code, base-24 encoding, permutation operations
- `src/lib/logcabin.ts` — Log Cabin block geometry calculations
- `src/components/LogCabinBlock.astro` — Single block SVG renderer
- `src/components/LogCabinQuilt.astro` — Full quilt with setting options
- `src/pages/logcabin.astro` — Main page for this concept

## Key References
- Background doc Section 1: Packard (2015) on Log Cabin symmetry settings
- Background doc Section 1: Fisher's Quaternion Quilt (demonstrating algebraic structure through color)
- Background doc Section 2: Color-permutation encoding as antisymmetry (Goldstine & Ellison 2023)
- Beyer, *Designing Tessellations* (1999) — systematic color arrangement in tessellating patterns
