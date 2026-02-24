/**
 * Foundation Paper Piecing Message Encoding
 *
 * Encodes messages in the choice sequence of a leaf-plucking algorithm
 */

import type { LeafPluckStep } from './hypergraph';

/**
 * Encode a message into a sewing order by making choices at each non-forced step
 * @param steps - Leaf-plucking sequence with choices
 * @param message - Text message to encode
 * @returns Sewing order (sequence of face IDs)
 */
export function encodeInOrder(steps: LeafPluckStep[], message: string): number[] {
  // Convert message to bit array
  const encoder = new TextEncoder();
  const bytes = encoder.encode(message);
  const bits: number[] = [];

  for (const byte of bytes) {
    for (let i = 7; i >= 0; i--) {
      bits.push((byte >>> i) & 1);
    }
  }

  const sewingOrder: number[] = [];
  let bitIdx = 0;

  for (const step of steps) {
    if (step.isForcedStep || step.choices.length === 1) {
      // Forced step - no choice, use the only option
      sewingOrder.push(step.choices[0]);
    } else {
      // Choice available - use bits to choose
      const numChoices = step.choices.length;
      const bitsNeeded = Math.floor(Math.log2(numChoices));

      let choiceIdx = 0;
      for (let i = 0; i < bitsNeeded; i++) {
        if (bitIdx < bits.length) {
          choiceIdx = (choiceIdx << 1) | bits[bitIdx];
          bitIdx++;
        }
      }

      // Ensure choice is within bounds
      choiceIdx = choiceIdx % numChoices;
      sewingOrder.push(step.choices[choiceIdx]);
    }
  }

  return sewingOrder;
}

/**
 * Decode a sewing order back to a message
 * @param steps - Original leaf-plucking sequence (defines the encoding structure)
 * @param sewingOrder - Actual sewing order to decode
 * @returns Decoded message
 */
export function decodeFromOrder(steps: LeafPluckStep[], sewingOrder: number[]): string {
  const bits: number[] = [];

  for (let i = 0; i < steps.length && i < sewingOrder.length; i++) {
    const step = steps[i];
    const chosenFace = sewingOrder[i];

    if (step.isForcedStep || step.choices.length === 1) {
      // Forced step - no information encoded
      continue;
    }

    // Find which choice was made
    const choiceIdx = step.choices.indexOf(chosenFace);
    if (choiceIdx === -1) {
      console.warn(`Face ${chosenFace} not in choices for step ${i}`);
      continue;
    }

    // Extract bits from the choice
    const numChoices = step.choices.length;
    const bitsNeeded = Math.floor(Math.log2(numChoices));

    for (let j = bitsNeeded - 1; j >= 0; j--) {
      bits.push((choiceIdx >>> j) & 1);
    }
  }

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
 * Simple stub encoding for demonstration
 * When the pattern doesn't have enough encoding capacity, just return a basic sewing order
 */
export function createBasicSewingOrder(steps: LeafPluckStep[]): number[] {
  return steps.map(step => step.choices[0]);
}
