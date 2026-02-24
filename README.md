# Quilt Math — Proof of Concept Platform

A collection of interactive mathematical proofs-of-concept exploring the deep mathematics hidden in traditional American quilt patterns. Built with Astro, deployed on Vercel.

## Live Site
https://quilt-math.vercel.app (deploy your own — see below)

## The Five Concepts

| Concept | Pattern | Math | Status |
|---------|---------|------|--------|
| [Burnside Encoding](/burnside) | Nine-Patch | D₄ group action, Burnside's lemma, 102 distinct blocks | PoC 1 |
| [Wallpaper Cipher](/wallpaper) | Generic grid | 17 wallpaper groups, symmetry switching | PoC 2 |
| [Log Cabin Cipher](/logcabin) | Log Cabin | S₄ permutations, base-24 encoding | PoC 3 |
| [Paper Piecing Cipher](/paperpiecing) | Stained glass | Hypergraph acyclicity, leaf-plucking, FPP | PoC 4 |
| [Wedding Ring Cipher](/doublewing) | Double Wedding Ring | Link diagrams, knot theory, writhe | PoC 5 |

## Project Structure

```
quilt-math/
├── astro.config.mjs          # Astro config (Vercel adapter)
├── package.json
├── tsconfig.json
├── vercel.json
├── specs/                    # Claude Code spec files (this repo)
│   ├── 01-burnside-d4-encoding.md
│   ├── 02-wallpaper-group-encoding.md
│   ├── 03-log-cabin-permutation-encoding.md
│   ├── 04-hypergraph-paper-piecing.md
│   └── 05-knot-theory-dwr-encoding.md
├── public/
│   └── favicon.svg
└── src/
    ├── layouts/
    │   └── Base.astro          # Shared layout with nav
    ├── pages/
    │   ├── index.astro         # Landing page
    │   ├── burnside.astro      # Concept 1
    │   ├── wallpaper.astro     # Concept 2
    │   ├── logcabin.astro      # Concept 3
    │   ├── paperpiecing.astro  # Concept 4
    │   └── doublewing.astro    # Concept 5
    ├── components/
    │   ├── Nav.astro
    │   ├── ConceptCard.astro   # Landing page cards
    │   ├── MathNote.astro      # Expandable math explanation boxes
    │   └── [concept-specific components per spec]
    └── lib/
        ├── d4.ts               # D₄ group operations (Concept 1)
        ├── codebook.ts         # 102-block codebook (Concept 1)
        ├── wallpaper.ts        # Wallpaper group generators (Concept 2)
        ├── permutations.ts     # Lehmer code, S₄ (Concept 3)
        ├── logcabin.ts         # Log Cabin geometry (Concept 3)
        ├── planar.ts           # Planar subdivision (Concept 4)
        ├── hypergraph.ts       # Hypergraph ops (Concept 4)
        ├── fpp-encoding.ts     # FPP message encoding (Concept 4)
        ├── dwr-geometry.ts     # DWR layout (Concept 5)
        ├── knot-theory.ts      # Writhe, linking number (Concept 5)
        └── crossing-encoding.ts # Crossing bit encoding (Concept 5)
```

## Setup

### Prerequisites
- Node.js 18+
- A Vercel account (free tier works)

### Local Development
```bash
npm install
npm run dev
# → http://localhost:4321
```

### Deploy to Vercel
```bash
# Option 1: Vercel CLI
npm install -g vercel
vercel deploy

# Option 2: Connect GitHub repo in Vercel dashboard
# → Import project → Framework: Astro → Deploy
```

## Building Individual Concepts with Claude Code

Each concept has a dedicated spec file in `/specs/`. Feed the spec to Claude Code:

```bash
claude "implement the proof of concept described in specs/01-burnside-d4-encoding.md"
```

Or implement all at once:
```bash
claude "implement all five proof of concepts described in the specs/ directory, following the project structure in README.md"
```

### Recommended Build Order
1. **Base framework first**: `Base.astro`, `Nav.astro`, `index.astro`, `ConceptCard.astro`
2. **Concept 1** (Burnside): Most self-contained, good for testing the SVG rendering pipeline
3. **Concept 3** (Log Cabin): Introduces permutation math, builds on Concept 1 patterns
4. **Concept 2** (Wallpaper): Builds on symmetry concepts from Concept 1
5. **Concept 4** (Paper Piecing): Most computationally complex; build after rendering pipeline is solid
6. **Concept 5** (Wedding Ring): Most visually complex; build last

## Design System

### Colors
```css
--bg:        #0F0E0B;   /* near-black parchment */
--surface:   #1A1814;   /* card background */
--border:    #2E2A22;   /* subtle border */
--text:      #F2ECD8;   /* antique linen text */
--muted:     #8B7355;   /* warm gray */
--accent-1:  #C8982A;   /* harvest gold (primary accent) */
--accent-2:  #8B1A1A;   /* barn red */
--accent-3:  #2C5F2E;   /* forest green */
--accent-4:  #1B3A7A;   /* indigo */
```

### Typography
- Headings: `Georgia, 'Times New Roman', serif` — evokes traditional quilt pattern books
- Body: `'Inter', system-ui, sans-serif` — modern, readable
- Math: `'KaTeX_Math', Georgia, serif` — for equations (use KaTeX for rendering)
- Code: `'JetBrains Mono', 'Fira Code', monospace`

### Component Conventions
- All SVG quilts: `viewBox="0 0 480 480"` minimum, responsive with `width="100%" height="auto"`
- Interactive elements: hover states with `--accent-1` (#C8982A) glow
- Math explanations: wrapped in `<MathNote>` component with expandable accordion
- Loading states: skeleton screens matching the quilt grid layout

## Vercel Configuration

`vercel.json`:
```json
{
  "framework": "astro",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install"
}
```

`astro.config.mjs`:
```javascript
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel/static';

export default defineConfig({
  output: 'static',
  adapter: vercel(),
  site: 'https://quilt-math.vercel.app',
});
```

## Math Rendering
Use KaTeX for inline and display math:
```bash
npm install @astrojs/katex
```

In components, use:
```astro
---
import 'katex/dist/katex.min.css';
---
<span class="math">$$D_4 \text{ orbit count} = \frac{1}{8}(512 + 8 + 32 + 8 + 64 + 64 + 64 + 64) = 102$$</span>
```

## Academic References
All five concepts draw from the following key papers:

**Freely accessible:**
- Keller & Trotter, *Applied Combinatorics* (Pólya chapter): https://appliedcombinatorics.org/book/ch_polya.html
- Hebb (2003), Bridges: https://archive.bridgesmathart.org/2003/bridges2003-511.pdf
- Leake et al. (2021): https://mackenzieleake.com/projects/paperpiecing/
- Nimkulrat & Matthews (2013): https://nithikul.com/PDF/Nimkulrat&Matthews_IASDR2013.pdf
- Full Bridges archive: https://archive.bridgesmathart.org/

**Books (library/purchase):**
- McDowell (1994), *Symmetry: A Design System for Quiltmakers*
- belcastro & Yackel (2018), *Figuring Fibers* (AMS) — esp. Nimershiem's chapter on link complements

## Contributing
Each concept is self-contained. To add a new concept:
1. Write a spec in `/specs/NN-concept-name.md` following the existing format
2. Add a route in `/src/pages/`
3. Add library code in `/src/lib/`
4. Add a card to `/src/pages/index.astro`
