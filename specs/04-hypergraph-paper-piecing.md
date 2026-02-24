# Concept 4: Hypergraph / Paper-Piecing Structure as Error Correction — Proof of Concept Spec

## Overview
Build an interactive visualization of Leake et al.'s (2021) landmark result: a quilt pattern is foundation paper-pieceable if and only if its dual hypergraph is acyclic. Messages are encoded in the **sewing order** (the leaf-plucking sequence of the acyclic hypergraph), and the hypergraph's redundant structure provides natural error correction. The resulting patterns look like stained-glass windows.

## Background Math

### Foundation Paper Piecing (FPP)
In FPP, a quilter:
1. Draws a pattern on paper (the template)
2. Sews fabric pieces onto the template in a specific order
3. Each piece is sewn, then folded back and pressed
4. The sewing order matters: you can only sew a piece if its seam line is currently accessible (not buried under previously-sewn pieces)

### Leake et al.'s Formalization (SIGGRAPH 2021)
**Representation**: A quilt pattern is a planar subdivision — faces (fabric pieces), edges (seam lines), and vertices (corners). The **dual hypergraph** H has:
- One node for each face (fabric piece)
- One hyperedge for each vertex of the planar subdivision, containing all faces incident to that vertex

**Key Theorem**: A quilt pattern is foundation paper-pieceable if and only if its dual hypergraph H is **acyclic** (i.e., H is a hypertree).

**Leaf-Plucking Algorithm**:
1. Find a "leaf" face — a face incident to only one vertex shared with other faces
2. That face can be sewn first (it's accessible)
3. Remove it from the hypergraph
4. Repeat until all faces are ordered

The leaf-plucking order IS the sewing order, and this is the valid sewing sequence.

### Encoding in the Sewing Order
If a pattern has N faces, there may be multiple valid leaf-plucking orders (the hypergraph may have multiple leaves at each step). Different valid orderings encode different data:
- At each step with k possible leaves, we make a binary (or k-ary) choice
- The sequence of choices encodes a message
- If fabric damage obscures one face, the remaining ordering constraints may still allow decoding (error resilience)

### Error Correction Structure
The acyclic hypergraph structure provides redundancy:
- Some orderings are forced (only one valid leaf → no choice → no information, but verification bits)
- Forced steps act as **synchronization markers** — they let the decoder stay aligned even after errors
- The hypergraph structure can be used to detect inconsistencies (a claimed ordering that isn't a valid leaf-plucking sequence signals damage/error)

## What to Build

### Core Components

**1. Planar Subdivision Generator**
Generate valid FPP-able patterns (acyclic dual hypergraphs):

```typescript
interface Face {
  id: number;
  vertices: number[];  // ordered list of vertex indices
  neighbors: number[]; // adjacent face ids
}

interface Pattern {
  faces: Face[];
  vertices: [number, number][];  // x,y coordinates
  edges: [number, number][];     // vertex index pairs
}

// Generate a random FPP-able pattern with n faces
// Method: start with a rectangle, recursively subdivide with lines
// Each subdivision cut = one seam line
// Result is always a planar subdivision with acyclic dual (if cuts are straight lines)
function generateFPPPattern(numFaces: number, seed: number): Pattern;
```

**Key insight for generation**: Any pattern produced by sequential straight-line cuts of a convex polygon is guaranteed to be FPP-able. Use this to ensure all generated patterns are valid.

**2. Dual Hypergraph Builder**
```typescript
interface Hypergraph {
  nodes: number[];           // face ids
  hyperedges: number[][];    // each hyperedge = set of face ids sharing a vertex
}

function buildDualHypergraph(pattern: Pattern): Hypergraph;
function isAcyclic(H: Hypergraph): boolean;  // verify the theorem
```

**3. Leaf-Plucking Algorithm**
```typescript
// Returns ALL valid leaf-plucking orders (or a tree of choices)
function leafPluck(H: Hypergraph): LeafPluckTree;

interface LeafPluckTree {
  face: number;           // which face to sew at this step
  isForcedStep: boolean;  // true if only one valid leaf (no information)
  choices?: LeafPluckTree[]; // if multiple valid leaves, branch here
}

// Encode a message as a specific path through the LeafPluckTree
function encodeInOrder(tree: LeafPluckTree, message: string): number[];
// Returns the sewing order sequence encoding the message

// Decode a sewing order back to a message
function decodeFromOrder(tree: LeafPluckTree, order: number[]): string;
```

**4. Pattern Renderer (SVG)**
Render the quilt pattern as a stained-glass window:
- Each face is an irregular polygon, filled with a fabric color
- Seam lines rendered as dark outlines (simulating leading in stained glass)
- Color assignment: use a graph coloring algorithm so no two adjacent faces share a color
  - Min-colors for planar graph ≤ 4 (by four-color theorem)
  - Use 4 "fabric" colors with high visual contrast

```typescript
function renderPattern(
  pattern: Pattern,
  sewingOrder: number[],  // the encoded sewing order
  highlightStep?: number   // animate step-by-step sewing
): SVGElement;
```

**Animation mode**: 
- Step through the sewing order one face at a time
- Faces appear in order as if being sewn
- "Unsewn" faces shown as outline only
- Active face highlighted in gold

**5. Damage Simulation & Error Recovery**
```typescript
// Simulate damage: randomly mark k faces as "unreadable"
function simulateDamage(pattern: Pattern, damagedFaces: number[]): DamagedPattern;

// Attempt to recover message from partial ordering
function recoverFromDamage(
  tree: LeafPluckTree, 
  partialOrder: number[],  // known faces in order, with gaps
  damagedFaces: number[]
): { recovered: string; confidence: number };
```

**6. Interactive UI**
```
┌─────────────────────────────────────────────────────────┐
│  PAPER PIECING CIPHER: Hypergraph Error Correction     │
├──────────────────────────────────────────────────────── ┤
│ MESSAGE INPUT          │  PATTERN VISUALIZATION         │
│ [Text field]           │                                │
│ [# of faces: slider]   │  [SVG stained-glass pattern]  │
│ [Seed: number]         │                                │
│ [Encode]               │  [Step: 1/12] [▶ Animate]    │
├────────────────────────┤                                │
│ SEWING ORDER           │  Currently sewing: Face #7    │
│ 7 → 3 → 11 → 2 → ...  │  (highlighted in gold)        │
│                        │                                │
│ Forced steps: 3,8,11   │  Dual Hypergraph:             │
│ (synchronization marks) │  [Graph visualization]       │
├────────────────────────┤                                │
│ DAMAGE SIMULATION      │                                │
│ [Click faces to damage] │                               │
│ [Recover] → [decoded]  │                                │
└─────────────────────────────────────────────────────────┘
```

### Pattern Generation — Detailed Algorithm
To guarantee FPP-able patterns with varied aesthetic:

```
1. Start with a rectangle: 400×400px canvas
2. For i in 1...(numFaces-1):
   a. Choose a random existing face (polygon)
   b. Draw a random straight line through it (cutting it into two polygons)
   c. This adds one new face, one new edge, one or two new vertices
3. The resulting planar subdivision is always FPP-able
   (straight-line cuts of convex polygons always produce acyclic dual hypergraphs)
4. Assign face colors using greedy 4-coloring
```

### Hypergraph Visualization
Show the dual hypergraph alongside the pattern:
- Nodes = faces (positioned at face centroids)
- Hyperedges = convex hulls around their member nodes
- Color hyperedges by degree (number of incident faces)
- Animate leaf-plucking: remove leaf nodes one by one

### Error Correction — How Many Errors Can Be Tolerated?
For a pattern with F faces and S "forced" steps:
- S forced steps provide S parity/sync checks
- Up to S/2 damaged faces can be recovered (approximately)
- Show a live "error tolerance" meter in the UI

### Stained Glass Aesthetic
The visual output should genuinely look like stained glass:
- Face fill: translucent colored fabric textures (SVG patterns)
- Seam lines: 3px dark brown/black (#2C1810)
- Overall palette: jewel tones — ruby (#9B1B30), sapphire (#1B3A7A), emerald (#1B7A3A), amber (#C8982A), violet (#5B1B7A)
- Background (paper template): warm parchment (#F5EDD4)
- Sewing order overlay: number each face in sewing order (shown on hover)

## Files to Create
- `src/lib/planar.ts` — Planar subdivision generation and face/vertex/edge data structures
- `src/lib/hypergraph.ts` — Dual hypergraph construction, acyclicity testing, leaf-plucking
- `src/lib/fpp-encoding.ts` — Message encoding/decoding in sewing orders
- `src/components/FPPPattern.astro` — SVG pattern renderer with animation
- `src/components/HypergraphViz.astro` — Dual hypergraph visualization
- `src/pages/paperpiecing.astro` — Main page for this concept

## Key References
- Leake et al. (2021), *ACM Transactions on Graphics*: https://mackenzieleake.com/projects/paperpiecing/ — THE foundational paper
- Leake et al. (2022), UIST: Sketch-based FPP design
- Bakker & Verhoeff (2022), Bridges: "Algorithms to Construct Designs for Foundation Paper Piecing" — https://archive.bridgesmathart.org/2022/bridges2022-347.html
- Background doc Section 3: Fold mathematics and origami/FPP connections
