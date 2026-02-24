/**
 * Permutation Encoding using Lehmer Codes (Factoradic System)
 *
 * Provides bijection between integers 0-23 and all 24 permutations of [0,1,2,3]
 * Used for base-24 encoding in Log Cabin color assignments
 */

/**
 * Generate all 24 permutations of [0,1,2,3] in lexicographic order
 */
export function generateAllPermutations(): number[][] {
  const perms: number[][] = [];

  function permute(arr: number[], used: boolean[], current: number[]) {
    if (current.length === arr.length) {
      perms.push([...current]);
      return;
    }

    for (let i = 0; i < arr.length; i++) {
      if (!used[i]) {
        used[i] = true;
        current.push(arr[i]);
        permute(arr, used, current);
        current.pop();
        used[i] = false;
      }
    }
  }

  permute([0, 1, 2, 3], [false, false, false, false], []);
  return perms;
}

/**
 * Convert integer (0-23) to permutation using Lehmer code (factoradic)
 * @param index - Integer in range [0, 23]
 * @returns Permutation of [0,1,2,3]
 */
export function indexToPermutation(index: number): number[] {
  if (index < 0 || index >= 24) {
    throw new Error(`Index ${index} out of range [0, 23]`);
  }

  // Convert index to factoradic representation
  const factoradic: number[] = [];
  let remaining = index;
  for (let i = 1; i <= 4; i++) {
    factoradic.unshift(remaining % (i + 1));
    remaining = Math.floor(remaining / (i + 1));
  }

  // Build permutation from factoradic
  const available = [0, 1, 2, 3];
  const permutation: number[] = [];

  for (let i = 0; i < 4; i++) {
    const digit = factoradic[i];
    permutation.push(available[digit]);
    available.splice(digit, 1);
  }

  return permutation;
}

/**
 * Convert permutation to integer (0-23) using Lehmer code
 * @param perm - Permutation of [0,1,2,3]
 * @returns Integer in range [0, 23]
 */
export function permutationToIndex(perm: number[]): number {
  if (perm.length !== 4) {
    throw new Error('Permutation must have exactly 4 elements');
  }

  // Compute Lehmer code (factoradic)
  const lehmer: number[] = [];
  for (let i = 0; i < 4; i++) {
    let smaller = 0;
    for (let j = i + 1; j < 4; j++) {
      if (perm[j] < perm[i]) {
        smaller++;
      }
    }
    lehmer.push(smaller);
  }

  // Convert factoradic to decimal
  let index = 0;
  for (let i = 0; i < 4; i++) {
    index = index * (i + 1) + lehmer[i];
  }

  return index;
}

/**
 * Encode UTF-8 text as sequence of base-24 digits (permutation indices)
 */
export function textToBase24(text: string): number[] {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);

  if (bytes.length === 0) return [];

  // Convert bytes to big integer (base 256)
  let value = 0n;
  for (const byte of bytes) {
    value = value * 256n + BigInt(byte);
  }

  // Convert to base 24
  const digits: number[] = [];
  if (value === 0n) {
    return [0];
  }

  while (value > 0n) {
    const digit = Number(value % 24n);
    digits.push(digit);
    value = value / 24n;
  }

  // Digits are in reverse order
  return digits.reverse();
}

/**
 * Decode base-24 digits back to UTF-8 text
 */
export function base24ToText(digits: number[]): string {
  if (digits.length === 0) return '';

  // Validate digits
  for (const d of digits) {
    if (d < 0 || d >= 24 || !Number.isInteger(d)) {
      throw new Error(`Invalid base-24 digit: ${d}`);
    }
  }

  // Convert to big integer
  let value = 0n;
  for (const digit of digits) {
    value = value * 24n + BigInt(digit);
  }

  // Convert to bytes (base 256)
  if (value === 0n) {
    return '';
  }

  const bytes: number[] = [];
  while (value > 0n) {
    bytes.push(Number(value % 256n));
    value = value / 256n;
  }

  // Bytes are in reverse order
  const decoder = new TextDecoder();
  return decoder.decode(new Uint8Array(bytes.reverse()));
}

/**
 * Get the permutation for a given base-24 digit
 */
export function getPermutationForDigit(digit: number): number[] {
  return indexToPermutation(digit);
}

/**
 * Encode message text to array of permutations
 */
export function encodeMessage(text: string): number[][] {
  const digits = textToBase24(text);
  return digits.map(d => indexToPermutation(d));
}

/**
 * Decode array of permutations to message text
 */
export function decodeMessage(permutations: number[][]): string {
  const digits = permutations.map(p => permutationToIndex(p));
  return base24ToText(digits);
}
