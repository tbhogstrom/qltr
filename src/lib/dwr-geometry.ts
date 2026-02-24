/**
 * Double Wedding Ring Geometry
 *
 * Generates the interlocking ring pattern and identifies crossing points
 */

export interface Ring {
  id: number;
  centerX: number;
  centerY: number;
  radius: number;
}

export interface Crossing {
  id: number;
  ring1Id: number;
  ring2Id: number;
  x: number;
  y: number;
  isRing1Over: boolean; // THE ENCODING BIT
}

export interface DWRLayout {
  rings: Ring[];
  crossings: Crossing[];
  gridRows: number;
  gridCols: number;
}

/**
 * Generate a Double Wedding Ring layout
 * Rings arranged in an offset grid pattern
 */
export function generateDWRLayout(rows: number, cols: number): DWRLayout {
  const rings: Ring[] = [];
  const crossings: Crossing[] = [];

  const ringRadius = 50;
  const spacing = ringRadius * 1.8; // Spacing between ring centers

  let ringId = 0;
  let crossingId = 0;

  // Generate rings in offset grid
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const offsetX = (row % 2) * (spacing / 2); // Offset every other row
      const centerX = col * spacing + offsetX + ringRadius + 20;
      const centerY = row * spacing + ringRadius + 20;

      rings.push({
        id: ringId++,
        centerX,
        centerY,
        radius: ringRadius,
      });
    }
  }

  // Find crossings (rings that overlap)
  for (let i = 0; i < rings.length; i++) {
    for (let j = i + 1; j < rings.length; j++) {
      const r1 = rings[i];
      const r2 = rings[j];

      const dx = r2.centerX - r1.centerX;
      const dy = r2.centerY - r1.centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If rings overlap, create crossing points
      if (distance < r1.radius + r2.radius && distance > Math.abs(r1.radius - r2.radius)) {
        // Calculate crossing point (midpoint between centers for simplicity)
        const cx = (r1.centerX + r2.centerX) / 2;
        const cy = (r1.centerY + r2.centerY) / 2;

        crossings.push({
          id: crossingId++,
          ring1Id: r1.id,
          ring2Id: r2.id,
          x: cx,
          y: cy,
          isRing1Over: false, // Default to ring 1 under (will be set by encoding)
        });
      }
    }
  }

  return {
    rings,
    crossings,
    gridRows: rows,
    gridCols: cols,
  };
}

/**
 * Get the bounding box of the layout
 */
export function getLayoutBounds(layout: DWRLayout): { width: number; height: number } {
  if (layout.rings.length === 0) {
    return { width: 400, height: 400 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const ring of layout.rings) {
    minX = Math.min(minX, ring.centerX - ring.radius);
    maxX = Math.max(maxX, ring.centerX + ring.radius);
    minY = Math.min(minY, ring.centerY - ring.radius);
    maxY = Math.max(maxY, ring.centerY + ring.radius);
  }

  return {
    width: maxX - minX + 40,
    height: maxY - minY + 40,
  };
}
