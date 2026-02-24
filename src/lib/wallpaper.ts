/**
 * Wallpaper Group Generators and Symmetry Detection
 *
 * Implements 4 wallpaper groups commonly found in quilts:
 * - P4M: 4-fold rotation + 4 mirror axes (highest symmetry)
 * - P4: 4-fold rotation only, no mirrors
 * - PMM: 2 perpendicular mirror axes
 * - PM: 1 mirror axis only
 */

export type WallpaperGroup = 'P4M' | 'P4' | 'PMM' | 'PM';

export type CellPattern = number[][]; // 4x4 grid of color indices (0-2)

const COLORS_PER_CELL = 3; // background, primary, accent

/**
 * Generate a 4×4 cell exhibiting the specified wallpaper symmetry
 * @param group - Which wallpaper group to generate
 * @param seed - Deterministic seed for pattern variation
 * @returns 4×4 grid of color indices
 */
export function generateCell(group: WallpaperGroup, seed: number): CellPattern {
  switch (group) {
    case 'P4M':
      return generateP4M(seed);
    case 'P4':
      return generateP4(seed);
    case 'PMM':
      return generatePMM(seed);
    case 'PM':
      return generatePM(seed);
  }
}

/**
 * P4M: Start with 1×1 fundamental domain (one octant of the cell)
 * Apply D₄ symmetry (4 rotations + 4 reflections)
 */
function generateP4M(seed: number): CellPattern {
  const cell: CellPattern = Array(4).fill(0).map(() => Array(4).fill(0));

  // Fundamental domain: top-left 2×2 quadrant's top-left cell
  // This represents 1/8th of the full cell
  const hash = (seed * 2654435761) >>> 0;

  // Generate a simple asymmetric pattern in the fundamental domain
  const fd = [
    [(hash >>> 0) % 3, (hash >>> 2) % 3],
    [(hash >>> 4) % 3, (hash >>> 6) % 3]
  ];

  // Apply D₄ symmetry: fill all 4 quadrants with reflections and rotations
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      // Top-left quadrant
      cell[i][j] = fd[i][j];
      // Top-right quadrant (horizontal flip)
      cell[i][3-j] = fd[i][j];
      // Bottom-left quadrant (vertical flip)
      cell[3-i][j] = fd[i][j];
      // Bottom-right quadrant (180° rotation)
      cell[3-i][3-j] = fd[i][j];
    }
  }

  return cell;
}

/**
 * P4: 4-fold rotation only, NO reflections
 * Use an asymmetric fundamental domain
 */
function generateP4(seed: number): CellPattern {
  const cell: CellPattern = Array(4).fill(0).map(() => Array(4).fill(0));

  const hash = (seed * 2654435761) >>> 0;

  // Generate asymmetric 2×2 fundamental domain (top-left quadrant)
  const fd: number[][] = [
    [(hash >>> 0) % 3, (hash >>> 2) % 3],
    [(hash >>> 4) % 3, (hash >>> 6) % 3]
  ];

  // Make it explicitly asymmetric (no reflection symmetry)
  fd[0][1] = (fd[0][1] + 1) % 3; // Break horizontal symmetry
  fd[1][0] = (fd[1][0] + 2) % 3; // Break vertical symmetry

  // Apply only 4-fold rotation (90°, 180°, 270°)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      cell[i][j] = fd[i][j]; // 0° (identity)
      cell[j][3-i] = fd[i][j]; // 90° clockwise
      cell[3-i][3-j] = fd[i][j]; // 180°
      cell[3-j][i] = fd[i][j]; // 270° clockwise
    }
  }

  return cell;
}

/**
 * PMM: 2 perpendicular mirror axes (horizontal and vertical)
 * 2-fold rotation at corners
 */
function generatePMM(seed: number): CellPattern {
  const cell: CellPattern = Array(4).fill(0).map(() => Array(4).fill(0));

  const hash = (seed * 2654435761) >>> 0;

  // Fundamental domain: top-left 2×2 quadrant
  const fd: number[][] = [
    [(hash >>> 0) % 3, (hash >>> 2) % 3],
    [(hash >>> 4) % 3, (hash >>> 6) % 3]
  ];

  // Apply horizontal and vertical mirrors (no diagonal flips)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      cell[i][j] = fd[i][j]; // Top-left
      cell[i][3-j] = fd[i][j]; // Top-right (horizontal mirror)
      cell[3-i][j] = fd[i][j]; // Bottom-left (vertical mirror)
      cell[3-i][3-j] = fd[i][j]; // Bottom-right (both mirrors = 180° rotation)
    }
  }

  return cell;
}

/**
 * PM: Single mirror axis (vertical)
 * No rotational symmetry
 */
function generatePM(seed: number): CellPattern {
  const cell: CellPattern = Array(4).fill(0).map(() => Array(4).fill(0));

  const hash = (seed * 2654435761) >>> 0;

  // Fundamental domain: left half (2×4)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      const color = (hash >>> (i * 2 + j)) % 3;
      cell[i][j] = color; // Left half
      cell[i][3-j] = color; // Right half (vertical mirror)
    }
  }

  return cell;
}

/**
 * Detect which wallpaper group a cell belongs to
 * Tests for presence of various symmetries
 */
export function detectSymmetry(cell: CellPattern): WallpaperGroup {
  const has4Fold = hasRotation4Fold(cell);
  const hasHMirror = hasHorizontalMirror(cell);
  const hasVMirror = hasVerticalMirror(cell);
  const hasDiagMirror = hasDiagonalMirror(cell);

  // P4M: 4-fold rotation + mirrors
  if (has4Fold && hasHMirror && hasVMirror && hasDiagMirror) {
    return 'P4M';
  }

  // P4: 4-fold rotation, no mirrors
  if (has4Fold && !hasHMirror && !hasVMirror) {
    return 'P4';
  }

  // PMM: perpendicular mirrors, no 4-fold rotation
  if (!has4Fold && hasHMirror && hasVMirror) {
    return 'PMM';
  }

  // PM: single mirror
  if (hasHMirror || hasVMirror) {
    return 'PM';
  }

  // Default to PM if unclear
  return 'PM';
}

/**
 * Test if cell has 4-fold rotational symmetry
 */
function hasRotation4Fold(cell: CellPattern): boolean {
  // Check if rotating 90° produces the same pattern
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      // After 90° CW rotation: (i,j) → (j, 3-i)
      if (cell[i][j] !== cell[j][3-i]) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Test if cell has horizontal mirror symmetry
 */
function hasHorizontalMirror(cell: CellPattern): boolean {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      if (cell[i][j] !== cell[i][3-j]) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Test if cell has vertical mirror symmetry
 */
function hasVerticalMirror(cell: CellPattern): boolean {
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 4; j++) {
      if (cell[i][j] !== cell[3-i][j]) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Test if cell has diagonal mirror symmetry
 */
function hasDiagonalMirror(cell: CellPattern): boolean {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (cell[i][j] !== cell[j][i]) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Encode text message to wallpaper groups
 * Each group represents 2 bits: P4M=00, P4=01, PMM=10, PM=11
 */
export function encodeMessage(text: string): WallpaperGroup[][] {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);

  // Convert bytes to bits
  const bits: number[] = [];
  for (const byte of bytes) {
    for (let i = 7; i >= 0; i--) {
      bits.push((byte >>> i) & 1);
    }
  }

  // Convert bit pairs to groups
  const groups: WallpaperGroup[] = [];
  for (let i = 0; i < bits.length; i += 2) {
    const bit1 = bits[i] || 0;
    const bit2 = bits[i + 1] || 0;
    const value = (bit1 << 1) | bit2;

    switch (value) {
      case 0b00: groups.push('P4M'); break;
      case 0b01: groups.push('P4'); break;
      case 0b10: groups.push('PMM'); break;
      case 0b11: groups.push('PM'); break;
    }
  }

  // Arrange in a roughly square grid
  const cols = Math.ceil(Math.sqrt(groups.length));
  const rows = Math.ceil(groups.length / cols);

  const grid: WallpaperGroup[][] = [];
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
      grid[r][c] = groups[idx] || 'P4M'; // Pad with P4M
      idx++;
    }
  }

  return grid;
}

/**
 * Decode wallpaper group grid back to text
 */
export function decodeMessage(grid: WallpaperGroup[][]): string {
  const bits: number[] = [];

  for (const row of grid) {
    for (const group of row) {
      let value: number;
      switch (group) {
        case 'P4M': value = 0b00; break;
        case 'P4': value = 0b01; break;
        case 'PMM': value = 0b10; break;
        case 'PM': value = 0b11; break;
      }
      bits.push((value >>> 1) & 1);
      bits.push(value & 1);
    }
  }

  // Convert bits to bytes
  const bytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | (bits[i + j] || 0);
    }
    bytes.push(byte);
  }

  // Convert bytes to text
  const decoder = new TextDecoder();
  return decoder.decode(new Uint8Array(bytes)).replace(/\0+$/, ''); // Remove null padding
}
