/**
 * Crossing Bit Encoding for Double Wedding Ring
 *
 * Each crossing encodes 1 bit (over/under)
 */

import type { Crossing, DWRLayout } from './dwr-geometry';

/**
 * Encode a text message into crossing assignments
 * Each bit determines one crossing's over/under state
 */
export function encodeMessage(layout: DWRLayout, message: string): Crossing[] {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(message);

  // Convert bytes to bits
  const bits: number[] = [];
  for (const byte of bytes) {
    for (let i = 7; i >= 0; i--) {
      bits.push((byte >>> i) & 1);
    }
  }

  // Assign bits to crossings
  const encodedCrossings = layout.crossings.map((crossing, idx) => ({
    ...crossing,
    isRing1Over: idx < bits.length ? bits[idx] === 1 : false,
  }));

  return encodedCrossings;
}

/**
 * Decode crossing assignments back to text
 */
export function decodeMessage(crossings: Crossing[]): string {
  // Extract bits from crossings
  const bits: number[] = crossings.map(c => c.isRing1Over ? 1 : 0);

  // Convert bits to bytes
  const bytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8 && i + j < bits.length; j++) {
      byte = (byte << 1) | bits[i + j];
    }
    if (i + 8 <= bits.length) {
      bytes.push(byte);
    }
  }

  // Convert bytes to text
  const decoder = new TextDecoder();
  return decoder.decode(new Uint8Array(bytes)).replace(/\0+$/, '');
}

/**
 * Get encoding capacity for a layout
 */
export function getEncodingCapacity(layout: DWRLayout): { bits: number; bytes: number; chars: number } {
  const bits = layout.crossings.length;
  const bytes = Math.floor(bits / 8);
  const chars = bytes; // Approximate ASCII characters

  return { bits, bytes, chars };
}
