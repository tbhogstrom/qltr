/**
 * Dual Hypergraph Construction and Leaf-Plucking Algorithm
 *
 * Implements Leake et al.'s formalization of Foundation Paper Piecing
 * as acyclic hypergraph traversal.
 */

import type { Pattern, Face } from './planar';

export interface Hypergraph {
  nodes: number[]; // face ids
  hyperedges: Set<number>[]; // each hyperedge = set of face ids sharing a vertex
  nodeToHyperedges: Map<number, number[]>; // which hyperedges each node belongs to
}

export interface LeafPluckStep {
  faceId: number;
  isForcedStep: boolean; // true if only one valid leaf (no choice)
  choices: number[]; // all valid leaf choices at this step
}

/**
 * Build the dual hypergraph from a planar pattern
 * Each vertex in the pattern becomes a hyperedge containing all incident faces
 */
export function buildDualHypergraph(pattern: Pattern): Hypergraph {
  const nodes = pattern.faces.map(f => f.id);
  const hyperedges: Set<number>[] = [];
  const nodeToHyperedges = new Map<number, number[]>();

  // Initialize node-to-hyperedge mapping
  nodes.forEach(nodeId => {
    nodeToHyperedges.set(nodeId, []);
  });

  // For each vertex in the pattern, create a hyperedge
  pattern.vertices.forEach((vertex, vIdx) => {
    const incidentFaces = new Set<number>();

    // Find all faces that contain this vertex
    pattern.faces.forEach(face => {
      if (face.vertices.includes(vertex.id)) {
        incidentFaces.add(face.id);
      }
    });

    if (incidentFaces.size > 1) {
      // Only add hyperedge if it connects multiple faces
      const heIdx = hyperedges.length;
      hyperedges.push(incidentFaces);

      // Update node-to-hyperedge mapping
      incidentFaces.forEach(faceId => {
        const edges = nodeToHyperedges.get(faceId) || [];
        edges.push(heIdx);
        nodeToHyperedges.set(faceId, edges);
      });
    }
  });

  return {
    nodes,
    hyperedges,
    nodeToHyperedges,
  };
}

/**
 * Test if a hypergraph is acyclic (hypertree)
 * A hypergraph is acyclic if it can be reduced to empty via leaf-plucking
 */
export function isAcyclic(H: Hypergraph): boolean {
  const remainingNodes = new Set(H.nodes);
  const remainingHyperedges = H.hyperedges.map(he => new Set(he));

  while (remainingNodes.size > 0) {
    // Find a leaf node (appears in exactly one hyperedge with other nodes)
    let leafFound = false;

    for (const node of remainingNodes) {
      const nodeHyperedges = H.nodeToHyperedges.get(node) || [];
      const activeHyperedges = nodeHyperedges.filter(heIdx =>
        remainingHyperedges[heIdx].has(node) && remainingHyperedges[heIdx].size > 1
      );

      if (activeHyperedges.length === 1) {
        // This is a leaf - remove it
        remainingNodes.delete(node);
        activeHyperedges.forEach(heIdx => {
          remainingHyperedges[heIdx].delete(node);
        });
        leafFound = true;
        break;
      }
    }

    if (!leafFound) {
      // No leaf found but nodes remain - graph has a cycle
      return false;
    }
  }

  return true;
}

/**
 * Compute a leaf-plucking sequence (sewing order)
 * Returns all valid sewing orders as a tree of choices
 */
export function leafPluck(H: Hypergraph): LeafPluckStep[] {
  const remainingNodes = new Set(H.nodes);
  const remainingHyperedges = H.hyperedges.map(he => new Set(he));
  const sequence: LeafPluckStep[] = [];

  while (remainingNodes.size > 0) {
    // Find all current leaf nodes
    const leaves: number[] = [];

    for (const node of remainingNodes) {
      const nodeHyperedges = H.nodeToHyperedges.get(node) || [];
      const activeHyperedges = nodeHyperedges.filter(heIdx =>
        remainingHyperedges[heIdx].has(node) && remainingHyperedges[heIdx].size > 1
      );

      if (activeHyperedges.length <= 1) {
        // This is a leaf (connected to at most one other node)
        leaves.push(node);
      }
    }

    if (leaves.length === 0) {
      // No leaves found - shouldn't happen if graph is acyclic
      console.error('No leaves found, but nodes remain!', remainingNodes);
      break;
    }

    // Choose the first leaf (in a full implementation, we'd explore all branches)
    const chosenLeaf = leaves[0];
    const isForcedStep = leaves.length === 1;

    sequence.push({
      faceId: chosenLeaf,
      isForcedStep,
      choices: leaves,
    });

    // Remove the chosen leaf
    remainingNodes.delete(chosenLeaf);
    const nodeHyperedges = H.nodeToHyperedges.get(chosenLeaf) || [];
    nodeHyperedges.forEach(heIdx => {
      remainingHyperedges[heIdx].delete(chosenLeaf);
    });
  }

  return sequence;
}

/**
 * Get the number of encoding bits available in a sewing order
 * Each non-forced step with k choices encodes log2(k) bits
 */
export function getEncodingCapacity(sequence: LeafPluckStep[]): number {
  let bits = 0;
  for (const step of sequence) {
    if (!step.isForcedStep && step.choices.length > 1) {
      bits += Math.log2(step.choices.length);
    }
  }
  return bits;
}
