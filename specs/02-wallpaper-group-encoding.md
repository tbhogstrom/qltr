# Concept 2: Wallpaper Group Switching as a Data Layer — Proof of Concept Spec

## Overview
Build an interactive quilt that encodes data by locally switching between wallpaper symmetry groups. A base design uses the highly-symmetric P4M group; data bits are encoded by degrading symmetry in specific cells — switching to P4, P2, PM, or P1. The quilt reads as a coherent whole visually; a symmetry-detection algorithm recovers the encoded message.

## Background Math

### The 17 Wallpaper Groups
All periodic 2D patterns belong to one of 17 wallpaper groups (crystallographic plane groups), classified by which combinations of rotation, reflection, and glide reflection they possess. For quilts using square blocks, the relevant subhierarchy is:

```
P4M (most symmetric square group)
 ├── P4  (rotations only, no reflections)
 ├── PMM (two perpendicular mirror axes)
 │    └── PM  (one mirror axis)
 │         └── P1  (translation only)
 └── P4G (rotations + glide reflections)
```

### Encoding Scheme
- Divide quilt into "cells" of 4×4 blocks each
- Each cell is quilted with one of 4 wallpaper groups: **P4M, P4, PMM, PM**
- That's 2 bits per cell
- A 10×10 grid of cells → 200 bits → 25 bytes → ~25 ASCII characters

### Symmetry Group Identification
Each group has a visual fingerprint:
| Group | Rotation | Reflection | Glide Refl | Visual Signature |
|-------|----------|------------|------------|-----------------|
| P4M   | 4-fold   | ✓ (4 axes) | ✓          | Pinwheel + mirrors in all directions |
| P4    | 4-fold   | ✗          | ✗          | Pinwheel, no mirrors |
| PMM   | 2-fold   | ✓ (2 axes) | ✗          | Grid of rectangles with bilateral symmetry |
| PM    | none     | ✓ (1 axis) | ✗          | Stripes with one-way symmetry |

### Why This Works Visually
- At the quilt scale, all four groups "look" like repeating geometric patterns
- Only careful inspection of a specific block reveals which symmetries are present/absent
- The human eye integrates local patterns into a global design, masking the encoding

## What to Build

### Core Components

**1. Symmetry Group Renderer**
Each of the 4 symmetry groups gets a deterministic tile generator:

```typescript
type WallpaperGroup = 'P4M' | 'P4' | 'PMM' | 'PM';

// Given a group and a "seed" (determines the base motif),
// generate a 4×4 grid of colored sub-blocks that exhibits exactly that symmetry
function generateCell(group: WallpaperGroup, seed: number, colors: string[]): CellPattern;
```

- **P4M cell**: Start with a right-triangle motif in one octant; apply 8-fold (D₄) symmetry to fill the square. All 8 reflections + 4 rotations present.
- **P4 cell**: Start with an asymmetric L-shaped motif in one quadrant; apply 4-fold rotation only. No reflection symmetry.
- **PMM cell**: Start with a motif in one quadrant; reflect horizontally, then vertically. Has 2-fold rotation at corners.
- **PM cell**: Start with a motif in a half-cell; reflect across one axis only. No rotational symmetry.

**2. Encoder**
```typescript
function encodeMessage(text: string): WallpaperGroup[][];
// text → bytes → bits → pairs of bits → group assignments → 2D grid of groups
```
- Mapping: 00→P4M, 01→P4, 10→PMM, 11→PM
- Output: rows×cols grid of group labels

**3. Quilt Renderer**
- Render each cell as a 4×4 sub-grid of colored squares (each sub-square: 15px × 15px → cell = 60px × 60px)
- Use a consistent color palette across all cells so the quilt reads as unified
- Suggested palette: 3 colors — background (cream), primary (deep red/burgundy), accent (gold)
- Apply the symmetry operations to generate each cell's pattern from its seed

**4. Symmetry Detector (Decoder)**
```typescript
function detectSymmetry(cell: CellPattern): WallpaperGroup;
// Algorithmically test which symmetries are present in a rendered cell:
// 1. Test 4-fold rotation: does rotating 90° produce the same pattern?
// 2. Test horizontal reflection: does flipping horizontally produce same?
// 3. Test diagonal reflection: does reflecting across diagonal produce same?
// 4. Classify based on test results
```

**5. Interactive Decoder**
- User clicks on a cell in the rendered quilt
- App highlights the cell, shows its detected symmetry group with visual explanation
- Running tally decodes the message as user clicks through cells (or decode all at once)

**6. Symmetry Explorer Panel**
- Side-by-side display of the same base motif rendered under all 4 symmetry groups
- Annotated with symmetry axes and rotation centers
- Toggle to overlay symmetry axis lines on the quilt

### UI Layout
```
┌──────────────────────────────────────────────────────────┐
│  SYMMETRY CIPHER: Wallpaper Group Data Encoding         │
├──────────────────────────────────────┬───────────────────┤
│ ENCODE                               │ SYMMETRY EXPLORER │
│ [Text input]  [Encode]               │                   │
│                                      │ P4M  P4  PMM  PM  │
│ QUILT (click cells to decode)        │ [4 cell previews] │
│                                      │                   │
│ ┌──┬──┬──┬──┬──┐                    │ Symmetry axes:    │
│ │  │  │  │  │  │                    │ [toggle overlay]  │
│ ├──┼──┼──┼──┼──┤                    │                   │
│ │  │  │  │  │  │  ← quilt grid      │ DECODE PROGRESS   │
│ ├──┼──┼──┼──┼──┤                    │ Cell (2,3): P4    │
│ │  │  │  │  │  │                    │ → bits: 01        │
│ └──┴──┴──┴──┴──┘                    │                   │
│                                      │ Decoded so far:   │
│ [Decode All] [Clear]                 │ [text output]     │
└──────────────────────────────────────┴───────────────────┘
```

### Symmetry Group Generation — Implementation Detail

**P4M (D₄ symmetry):**
```
Start with a 2×2 "fundamental domain" (top-left quadrant of a 4×4 cell)
Apply: reflect right, reflect down, reflect diagonally
Result: 4-fold rotation + reflections in 4 axes
```

**P4 (C₄ symmetry):**
```
Start with a 2×2 "fundamental domain" (top-left quadrant)
Apply: rotate 90°, 180°, 270° — NO reflections
Use an asymmetric motif so reflections genuinely break symmetry
```

**PMM (D₂ symmetry):**
```
Start with a 2×4 "fundamental domain" (top half of 4×4 cell)
Apply: reflect vertically
Result: horizontal AND vertical mirror axes, 180° rotation at corners
NO 4-fold rotation
```

**PM (D₁ symmetry):**
```
Start with a 4×4 fundamental domain occupying left half
Apply: reflect right
Result: ONE vertical mirror axis only
NO rotation
```

### Seed-Based Motif Generation
To make the quilt visually varied (aesthetically richer than a uniform pattern):
- Each cell gets a seed derived from its position: `seed = row * width + col`
- The seed determines which sub-squares in the fundamental domain are colored vs. background
- Use a simple hash: `colored[i] = (seed * 2654435761 >> i) & 1`
- Constraint: ensure at least 2 and at most 6 of the 4 fundamental-domain cells are colored

### Color Palette
- Background: #F2ECD8 (antique linen)
- Primary: #8B1A1A (dark red / barn red)
- Accent: #C8982A (harvest gold)
- Sashing: #3D2B1F (dark walnut)
- Sashing width: 3px between cells

## Stretch Goals
- Implement all 17 wallpaper groups and encode in base-17 (each cell = one symbol)
- Overlay the symmetry group's orbifold notation on hover
- "Symmetry sampler" mode: generate a quilt that exhibits all 17 groups, one per cell

## Files to Create
- `src/lib/wallpaper.ts` — Wallpaper group generators and symmetry detector
- `src/lib/encoding.ts` — Bit-pair to group mapping, encoder/decoder
- `src/components/QuiltCell.astro` — Single 4×4 cell with symmetry group
- `src/components/SymmetryExplorer.astro` — Side-by-side group comparison
- `src/pages/wallpaper.astro` — Main page for this concept

## Key References
- McDowell, *Symmetry: A Design System for Quiltmakers* (1994) — wallpaper group classification
- Hebb, Bridges 2003: "The Mathematics of Quilting" — https://archive.bridgesmathart.org/2003/bridges2003-511.pdf
- Goldstine, Bridges 2017: "A Survey of Symmetry Samplers"
- Background doc Section 1: Geometry and symmetry groups
