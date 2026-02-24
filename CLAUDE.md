# Claude Code Implementation Guide — Quilt Math

This file tells Claude Code exactly how to implement the full project.
Run from the project root: `claude "follow CLAUDE.md"`

## Project Context
An Astro + Vercel site with 5 interactive proof-of-concept pages, each demonstrating
a mathematical structure hidden in traditional American quilt patterns.

The framework is already set up:
- `astro.config.mjs`, `package.json`, `vercel.json`, `tsconfig.json` — configured
- `src/layouts/Base.astro` — shared layout with nav, design system, and all CSS variables
- `src/pages/index.astro` — landing page (complete, do not modify)
- `src/pages/*.astro` — 5 stub pages (replace with full implementations)
- `specs/*.md` — detailed mathematical specs for each concept

## Implementation Order

### Phase 1: Install dependencies
```bash
npm install
```

### Phase 2: Implement shared utilities
Create `src/lib/utils.ts` with:
- SVG helper functions (createSVGElement, etc.)
- Color palette constants matching the design system

### Phase 3: Implement concepts in order

**Concept 1** (`specs/01-burnside-d4-encoding.md`):
1. `src/lib/d4.ts` — D₄ transformations on 3×3 grid
2. `src/lib/codebook.ts` — enumerate 102 distinct blocks, base-102 encoding
3. Replace `src/pages/burnside.astro` with full interactive implementation

**Concept 2** (`specs/02-wallpaper-group-encoding.md`):
1. `src/lib/wallpaper.ts` — P4M, P4, PMM, PM cell generators + symmetry detector
2. Replace `src/pages/wallpaper.astro`

**Concept 3** (`specs/03-log-cabin-permutation-encoding.md`):
1. `src/lib/permutations.ts` — Lehmer code, S₄, base-24
2. `src/lib/logcabin.ts` — Log Cabin block SVG geometry
3. Replace `src/pages/logcabin.astro`

**Concept 4** (`specs/04-hypergraph-paper-piecing.md`):
1. `src/lib/planar.ts` — planar subdivision generation
2. `src/lib/hypergraph.ts` — dual hypergraph, acyclicity, leaf-plucking
3. `src/lib/fpp-encoding.ts` — sewing order encoding
4. Replace `src/pages/paperpiecing.astro`

**Concept 5** (`specs/05-knot-theory-dwr-encoding.md`):
1. `src/lib/dwr-geometry.ts` — Double Wedding Ring layout
2. `src/lib/knot-theory.ts` — writhe, linking number, Kauffman bracket
3. `src/lib/crossing-encoding.ts` — bit assignment encoding
4. Replace `src/pages/doublewing.astro`

## Implementation Rules

### SVG Quilts
- All quilt SVGs: `viewBox="0 0 480 480"` minimum
- Use CSS classes from `Base.astro` design system (`.quilt-container`, `.panel`, etc.)
- Interactive elements: use vanilla JS event listeners (no framework)
- Quilts must be responsive: `width="100%" preserveAspectRatio="xMidYMid meet"`

### Astro + Interactivity
Since this is a static Astro site, all interactivity must use:
- `<script>` tags in Astro pages (vanilla JS)
- Inline SVG manipulation via DOM APIs
- No React, Vue, or other frameworks

Pattern for interactive pages:
```astro
---
import Base from '../layouts/Base.astro';
---

<Base title="..." concept={N}>
  <!-- Static HTML structure -->
  <div id="quilt-output" class="quilt-container"></div>
  <input id="message-input" type="text" placeholder="Enter message..." />
  <button id="encode-btn">Encode</button>
</Base>

<script>
  // All math libraries inlined or imported as modules
  // DOM manipulation here
  import { buildCodebook } from '../lib/codebook.ts'; // if using Astro's bundler
  
  document.getElementById('encode-btn').addEventListener('click', () => {
    // ... implementation
  });
</script>
```

### Design Consistency
Use CSS variables from Base.astro:
- `var(--bg)` `var(--surface)` `var(--surface-2)` for backgrounds
- `var(--accent-1)` (#C8982A gold) as the primary interactive color
- `var(--muted)` for secondary text
- `var(--border)` for dividers

Each concept page gets its own accent:
- Concept 1: #C8982A (gold)
- Concept 2: #8B1A1A (barn red)  
- Concept 3: #2C5F2E (forest green)
- Concept 4: #7B3FA0 (violet)
- Concept 5: #1B3A7A (indigo)

### Math Display
Add KaTeX rendering for key equations on each page:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.0/dist/katex.min.css" />
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.0/dist/katex.min.js"></script>
<script>
  katex.render("\\frac{1}{8}(512+8+32+8+64+64+64+64) = 102", document.getElementById('burnside-formula'));
</script>
```

### "About the Math" Sections
Each concept page must include a collapsible math explainer using the `.math-note` class:
```html
<details class="math-note">
  <summary>The Mathematics Behind This</summary>
  <p>...</p>
</details>
```

## Verification Checklist
After implementing each concept, verify:
- [ ] `npm run build` succeeds without errors
- [ ] The encoded quilt renders correctly for "Hello" as test input
- [ ] The decoder recovers "Hello" from the encoded quilt
- [ ] The quilt SVG is responsive (test at 320px and 1200px viewport)
- [ ] Math explainer text is accurate (cross-reference the spec's Background Math section)
- [ ] Key references are linked in the page footer or math notes

## Git Commits
When creating git commits:
- NEVER include "Co-Authored-By: Claude" or any similar attribution
- Write clear, concise commit messages in imperative mood
- Focus on what changed and why, not who wrote it

## Deploy to Vercel
```bash
# First time
npm install -g vercel
vercel login
vercel deploy

# Subsequent deploys
vercel deploy --prod
```

Or connect the GitHub repo in vercel.com → "Add New Project" → select repo → Framework: Astro → Deploy.
