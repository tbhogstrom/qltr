# Concept 5: Knot-Theoretic Link Encoding in Double Wedding Ring — Proof of Concept Spec

## Overview
Build an interactive visualization of the Double Wedding Ring quilt pattern as a mathematical link diagram. Each intersection of two rings in the traditional pattern is a **crossing** — a binary choice of over/under — encoding one bit of data. The encoding is "invisible": the quilt looks entirely traditional, but different over/under assignments carry different messages. This directly addresses the research gap identified in the background document.

## Background Math

### Links and Crossings
A **mathematical link** is a collection of closed curves in 3D space that may be intertwined. When projected onto a plane, the curves cross each other at **crossing points** — at each crossing, one strand passes *over* the other.

The **Double Wedding Ring** pattern consists of interlocking circular arcs. When the rings overlap, they create crossing points — exactly like a link diagram. The key insight:
- The quilt *looks* 2D (it lies flat)
- But which fabric layer is on top at each crossing encodes information
- This is realized in fabric by which piece is layered on top at each intersection

### The Double Wedding Ring Pattern
Traditional construction:
- A field of background squares
- Curved pieced "rings" formed by 4 arc segments (curved pieces) laid over the squares
- Each ring intersects adjacent rings at two points, creating a grid of crossings

A standard Double Wedding Ring quilt with N×N rings has approximately **2N(N-1) crossing points** — each crossing is a binary choice.

For a 4×4 ring arrangement:
- ~24 crossings → 24 bits → 3 bytes → ~3 ASCII characters
- For a 6×6 arrangement: ~60 crossings → 60 bits → 7.5 bytes

### Link Invariants
Different crossing assignments may produce topologically equivalent or inequivalent links. The **Jones polynomial** and **Alexander polynomial** are link invariants that distinguish different links. For our encoding:
- We don't require the encoded quilt to represent a specific link type
- BUT we can add a feature: show the computed link invariant as a mathematical "signature" of the encoded message

### Reidemeister Moves
Links are equivalent under three local moves (Reidemeister moves I, II, III). Implement these to demonstrate that topological equivalence ≠ identical crossing sequence, and therefore that two different messages can produce the same link (hash collisions in our encoding).

## What to Build

### Core Components

**1. Double Wedding Ring Geometry Generator**
```typescript
interface Ring {
  id: number;
  centerX: number;
  centerY: number;
  radius: number;
  arcs: Arc[];  // 4 arc segments forming the ring
}

interface Arc {
  ringId: number;
  startAngle: number;
  endAngle: number;
  fabricColor: string;
}

interface Crossing {
  id: number;
  ring1Id: number;
  ring2Id: number;
  x: number;
  y: number;
  isRing1Over: boolean;  // THE ENCODING BIT
}

// Generate the standard DWR layout
function generateDWRLayout(rows: number, cols: number): {
  rings: Ring[];
  crossings: Crossing[];
  backgroundSquares: Square[];
};
```

**Traditional DWR geometry:**
- Rings arranged in an offset grid (even rows offset by half a ring-width)
- Each ring overlaps with ~4 adjacent rings
- Overlap regions are curved "petal" shapes
- At each crossing point, one ring's arc segment lies over the other's

**2. Crossing Encoder/Decoder**
```typescript
// Assign crossing values based on message bits
function encodeMessage(crossings: Crossing[], message: string): Crossing[];
// text → bits → assign isRing1Over for each crossing

// Read crossing values back to bits
function decodeCrossings(crossings: Crossing[]): string;
```

**Encoding scheme:**
- Convert text to bit array (UTF-8)
- Assign bit i to crossing i: `crossings[i].isRing1Over = bits[i]`
- Pad to fill all available crossings

**3. SVG Quilt Renderer**
The renderer must correctly depict over/under crossings — this is the core visual challenge:

```typescript
function renderDWRQuilt(
  rings: Ring[],
  crossings: Crossing[],
  backgroundSquares: Square[],
  options: RenderOptions
): SVGElement;
```

**SVG layering for crossings:**
The key trick is using SVG's painter's algorithm (elements drawn later appear on top):
- Layer 1: background squares (cream fabric)
- Layer 2: all ring arc segments BELOW crossings (clip at crossing boundaries)
- Layer 3: crossing indicators (tiny break in lower arc)
- Layer 4: all ring arc segments ABOVE crossings

For each crossing at position (x,y):
- The "over" ring draws continuously through the crossing
- The "under" ring has a small visual break (gap) before and after the crossing
- This is the standard link diagram convention

**4. Crossing Visualization Modes**

**Mode 1: Traditional** — looks like a standard DWR quilt, crossings encoded in subtle fabric overlap
**Mode 2: Diagram** — render as a mathematical knot/link diagram with breaks at undercrossings  
**Mode 3: Highlighted** — color crossings by their bit value (red = 1, blue = 0) for decoding

Toggle between modes with a button.

**5. Link Invariant Calculator**
```typescript
// Compute the writhe of the link (signed count of crossings)
function computeWrithe(crossings: Crossing[]): number;

// Compute the linking number between each pair of rings
function computeLinkingNumber(ring1: Ring, ring2: Ring, crossings: Crossing[]): number;

// Compute a simplified bracket polynomial (Kauffman bracket)
// For small links (few crossings)
function computeKauffmanBracket(crossings: Crossing[]): Polynomial;
```

Display the writhe and linking number as mathematical properties of the encoded message.

**6. Interactive Decoder**
- Click on a crossing to toggle over/under (flip one bit)
- See decoded message update in real time
- "Crossing explorer" mode: click a crossing to see which two rings meet there, the over/under assignment, and the bit value

**7. Reidemeister Move Demonstrator**
Show that some crossing changes don't affect the link topology:
- Identify Reidemeister II move opportunities (two adjacent crossings between same pair of rings)
- Highlight them: flipping BOTH of these crossings together produces the same link
- This demonstrates error correction: some bit pairs are redundant (same link type)

### UI Layout
```
┌────────────────────────────────────────────────────────┐
│  WEDDING RING CIPHER: Knot-Theoretic Link Encoding    │
├────────────────────────────────────────────────────────┤
│ [Text input: "I do"]      [Grid size: 3×3 | 4×4 | 5×5]│
│ [Encode]  [Decode All]  [Mode: Traditional|Diagram|Map]│
├───────────────────────────┬────────────────────────────┤
│                           │ LINK PROPERTIES            │
│  [SVG: Double Wedding     │ Total crossings: 24        │
│   Ring quilt pattern]     │ Bits encoded: 24           │
│                           │ Writhe: +3                 │
│  Click crossings to       │ Linking number: (2,3)=+1   │
│  toggle over/under        │                            │
│                           │ DECODE                     │
│  ● = ring 1 over          │ Message:                   │
│  ○ = ring 2 over          │ [decoded text output]      │
│                           │                            │
│                           │ REIDEMEISTER MOVES         │
│                           │ Redundant crossing pairs:  │
│                           │ (7,8), (15,16) [highlight] │
└───────────────────────────┴────────────────────────────┘
```

### SVG Rendering — Detailed Approach

**Background squares:**
- Standard DWR uses 4-patch squares at the grid intersections
- Render as simple colored squares in alternating light/dark pairs

**Ring arcs:**
- Each ring is composed of 4 curved arc segments (SVG `<path>` with cubic Bézier curves)
- The arcs are the traditional "melon" or "clamshell" curved piecing shapes
- Each arc segment is a different "fabric color" (use 2-3 colors per ring, alternating)

**Crossing rendering with SVG clips:**
At each crossing point (cx, cy):
1. Compute which ring is "over" based on the bit
2. Render the "under" ring's arc with a small gap (use `stroke-dasharray` or clip-path):
   - Compute the arc's path parameter at the crossing point
   - Split the arc into two segments, with a 4px gap at the crossing
3. Render the "over" ring's arc continuously over the gap

**Fabric texture:**
- Use SVG `<pattern>` elements to simulate fabric texture (diagonal hatching)
- Background: cream (#F5F0E8) with fine linen texture
- Ring fabrics: 4-6 colors in floral/geometric patterns (simulated with SVG patterns)

### Traditional Color Schemes
| Name | Background | Ring Fabrics |
|------|-----------|--------------|
| Vintage | Cream | Rose, Blue, Green, Gold |  
| Modern | White | Teal, Coral, Navy, Sage |
| Classic | Ivory | Red, Navy, Gold |
| Celebration | White | Rainbow spectrum |

### Mathematical Notes for Display
Include an "About the Math" expandable section explaining:
- The definition of a link and crossing number
- Why DWR is a natural link diagram
- The Jones polynomial connection
- The research gap this demo fills (Nimershiem's link complement quilts; Nimkulrat's knot textile framework)
- How this connects to Thurston's topology work (referenced in Nimershiem chapter)

## Stretch Goals
- Implement the full Kauffman bracket polynomial calculation for small quilts (≤ 12 crossings)
- Show when two different messages produce the same link (collision detection)
- Reidemeister move-based error correction: given a slightly-damaged crossing sequence, find the nearest valid decoding
- Export: "Print your encoded quilt" as a PDF paper-piecing template (connect to Concept 4!)
- Celtic knot quilts as an alternative pattern (mentioned in the research gap)

## Files to Create
- `src/lib/dwr-geometry.ts` — DWR layout generation, ring/arc/crossing data structures
- `src/lib/knot-theory.ts` — Writhe, linking number, Kauffman bracket, Reidemeister moves
- `src/lib/crossing-encoding.ts` — Bit assignment, encoder/decoder
- `src/components/DWRQuilt.astro` — Full quilt SVG renderer
- `src/components/CrossingExplorer.astro` — Interactive crossing toggle
- `src/components/LinkProperties.astro` — Mathematical properties panel
- `src/pages/doublewing.astro` — Main page for this concept

## Key References
- Nimershiem, "Piecing Together Link Complements," in *Figuring Fibers* (AMS, 2018) — THE primary topology resource
- Nimkulrat & Matthews: "Mathematical Textiles: The Use of Knot Theory" — https://nithikul.com/PDF/Nimkulrat&Matthews_IASDR2013.pdf
- Markande & Matsumoto (Bridges 2020): "Knotty Knits are Tangles in Tori"
- Matsumoto (Bridges 2017): "Quilting the Klein Quartic" (genus topology)
- Background doc Section 4 and the identified research gap: "No standalone paper applies knot-theoretic link analysis to the Double Wedding Ring pattern"
