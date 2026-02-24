/**
 * Log Cabin Block Geometry
 *
 * Traditional Log Cabin blocks have a center square surrounded by
 * concentric "logs" (rectangular strips). We use 4 rings (center + 3 surrounding)
 * with independent color assignment to each ring.
 */

export interface LogCabinBlock {
  centerColor: number; // Ring 0
  ring1Color: number;  // Ring 1
  ring2Color: number;  // Ring 2
  ring3Color: number;  // Ring 3 (outermost)
}

/**
 * Create a Log Cabin block from a color permutation
 * @param permutation - Array of 4 color indices [ring0, ring1, ring2, ring3]
 * @returns Log Cabin block structure
 */
export function createBlock(permutation: number[]): LogCabinBlock {
  if (permutation.length !== 4) {
    throw new Error('Permutation must have exactly 4 elements');
  }

  return {
    centerColor: permutation[0],
    ring1Color: permutation[1],
    ring2Color: permutation[2],
    ring3Color: permutation[3],
  };
}

/**
 * Render a Log Cabin block as SVG strips
 * Traditional construction: center square + sequential strip addition (right, bottom, left, top, repeat)
 *
 * Block size: 80×80px
 * Center: 20×20px at position (30,30)
 * Strip width: 10px per ring
 */
export function renderLogCabinSVG(
  block: LogCabinBlock,
  palette: string[],
  x: number = 0,
  y: number = 0
): SVGGElement {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('transform', `translate(${x}, ${y})`);

  const blockSize = 80;
  const centerSize = 20;
  const stripWidth = 10;

  // Center square (ring 0)
  const center = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  center.setAttribute('x', '30');
  center.setAttribute('y', '30');
  center.setAttribute('width', centerSize.toString());
  center.setAttribute('height', centerSize.toString());
  center.setAttribute('fill', palette[block.centerColor]);
  center.setAttribute('stroke', '#3D2B1F');
  center.setAttribute('stroke-width', '0.5');
  group.appendChild(center);

  // Ring 1: Strips around center (width 10px)
  // Current bounding box after ring 0: (30, 30) to (50, 50)
  addRing(group, palette[block.ring1Color], 20, 30, 10);

  // Ring 2: Strips around ring 1 (width 10px)
  // Current bounding box: (20, 20) to (60, 60)
  addRing(group, palette[block.ring2Color], 10, 20, 10);

  // Ring 3: Outermost strips (width 10px)
  // Current bounding box: (10, 10) to (70, 70)
  addRing(group, palette[block.ring3Color], 0, 10, 10);

  return group;
}

/**
 * Add a ring of strips around the current bounding box
 * Traditional Log Cabin order: right, bottom, left, top
 */
function addRing(
  group: SVGGElement,
  color: string,
  outerOffset: number, // Distance from edge
  innerOffset: number, // Distance from edge of previous ring
  stripWidth: number
) {
  const blockSize = 80;

  // Right strip
  const right = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  right.setAttribute('x', (blockSize - innerOffset).toString());
  right.setAttribute('y', innerOffset.toString());
  right.setAttribute('width', stripWidth.toString());
  right.setAttribute('height', (blockSize - 2 * innerOffset).toString());
  right.setAttribute('fill', color);
  right.setAttribute('stroke', '#3D2B1F');
  right.setAttribute('stroke-width', '0.5');
  group.appendChild(right);

  // Bottom strip
  const bottom = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bottom.setAttribute('x', outerOffset.toString());
  bottom.setAttribute('y', (blockSize - innerOffset).toString());
  bottom.setAttribute('width', (blockSize - 2 * outerOffset).toString());
  bottom.setAttribute('height', stripWidth.toString());
  bottom.setAttribute('fill', color);
  bottom.setAttribute('stroke', '#3D2B1F');
  bottom.setAttribute('stroke-width', '0.5');
  group.appendChild(bottom);

  // Left strip
  const left = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  left.setAttribute('x', outerOffset.toString());
  left.setAttribute('y', outerOffset.toString());
  left.setAttribute('width', stripWidth.toString());
  left.setAttribute('height', (blockSize - 2 * outerOffset).toString());
  left.setAttribute('fill', color);
  left.setAttribute('stroke', '#3D2B1F');
  left.setAttribute('stroke-width', '0.5');
  group.appendChild(left);

  // Top strip
  const top = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  top.setAttribute('x', outerOffset.toString());
  top.setAttribute('y', outerOffset.toString());
  top.setAttribute('width', (blockSize - 2 * outerOffset).toString());
  top.setAttribute('height', stripWidth.toString());
  top.setAttribute('fill', color);
  top.setAttribute('stroke', '#3D2B1F');
  top.setAttribute('stroke-width', '0.5');
  group.appendChild(top);
}

/**
 * Extract permutation from a Log Cabin block
 */
export function blockToPermutation(block: LogCabinBlock): number[] {
  return [block.centerColor, block.ring1Color, block.ring2Color, block.ring3Color];
}
