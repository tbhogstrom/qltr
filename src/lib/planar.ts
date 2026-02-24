/**
 * Planar Subdivision Generation for Foundation Paper Piecing
 *
 * Generates random planar subdivisions by sequential straight-line cuts.
 * This guarantees the dual hypergraph is acyclic (FPP-able).
 */

export interface Vertex {
  id: number;
  x: number;
  y: number;
}

export interface Edge {
  id: number;
  v1: number; // vertex id
  v2: number; // vertex id
}

export interface Face {
  id: number;
  vertices: number[]; // ordered vertex ids (counterclockwise)
  neighbors: number[]; // adjacent face ids
  color: number; // for graph coloring
}

export interface Pattern {
  vertices: Vertex[];
  edges: Edge[];
  faces: Face[];
  width: number;
  height: number;
}

let nextVertexId = 0;
let nextEdgeId = 0;
let nextFaceId = 0;

/**
 * Generate a random FPP-able pattern with n faces
 * Uses sequential straight-line cuts to guarantee acyclic dual hypergraph
 */
export function generateFPPPattern(numFaces: number, seed: number, width: number = 400, height: number = 400): Pattern {
  // Reset IDs
  nextVertexId = 0;
  nextEdgeId = 0;
  nextFaceId = 0;

  // Seeded random number generator
  let rngState = seed;
  function random(): number {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return (rngState / 0x100000000);
  }

  // Start with a rectangle (1 face, 4 vertices, 4 edges)
  const vertices: Vertex[] = [
    { id: nextVertexId++, x: 0, y: 0 },
    { id: nextVertexId++, x: width, y: 0 },
    { id: nextVertexId++, x: width, y: height },
    { id: nextVertexId++, x: 0, y: height },
  ];

  const edges: Edge[] = [
    { id: nextEdgeId++, v1: 0, v2: 1 },
    { id: nextEdgeId++, v1: 1, v2: 2 },
    { id: nextEdgeId++, v1: 2, v2: 3 },
    { id: nextEdgeId++, v1: 3, v2: 0 },
  ];

  const faces: Face[] = [
    { id: nextFaceId++, vertices: [0, 1, 2, 3], neighbors: [], color: 0 }
  ];

  // Perform numFaces - 1 cuts to create numFaces faces
  for (let i = 1; i < numFaces; i++) {
    // Choose a random existing face to cut
    const faceIdx = Math.floor(random() * faces.length);
    const face = faces[faceIdx];

    // Choose a random cutting line through the face
    // For simplicity: cut from one edge to another (not vertex to vertex)
    const numVertices = face.vertices.length;

    if (numVertices < 3) continue; // Can't cut a face with < 3 vertices

    // Choose two edges to cut through
    const edge1Idx = Math.floor(random() * numVertices);
    const edge2Idx = (edge1Idx + 1 + Math.floor(random() * (numVertices - 2))) % numVertices;

    // Get the vertices of the two edges
    const v1a = face.vertices[edge1Idx];
    const v1b = face.vertices[(edge1Idx + 1) % numVertices];
    const v2a = face.vertices[edge2Idx];
    const v2b = face.vertices[(edge2Idx + 1) % numVertices];

    // Create cut points on each edge (not at vertices to avoid degeneracy)
    const t1 = 0.3 + random() * 0.4; // Parameter along edge 1
    const t2 = 0.3 + random() * 0.4; // Parameter along edge 2

    const cut1: Vertex = {
      id: nextVertexId++,
      x: vertices[v1a].x * (1 - t1) + vertices[v1b].x * t1,
      y: vertices[v1a].y * (1 - t1) + vertices[v1b].y * t1,
    };

    const cut2: Vertex = {
      id: nextVertexId++,
      x: vertices[v2a].x * (1 - t2) + vertices[v2b].x * t2,
      y: vertices[v2a].y * (1 - t2) + vertices[v2b].y * t2,
    };

    vertices.push(cut1, cut2);

    // Create new edge for the cut
    const cutEdge: Edge = {
      id: nextEdgeId++,
      v1: cut1.id,
      v2: cut2.id,
    };
    edges.push(cutEdge);

    // Split the face into two new faces
    // This is simplified - in a full implementation, we'd track exact topology
    const newFace1Vertices = [];
    const newFace2Vertices = [];

    // Distribute vertices to two new faces (simplified logic)
    for (let j = 0; j <= edge1Idx; j++) {
      newFace1Vertices.push(face.vertices[j]);
    }
    newFace1Vertices.push(cut1.id);
    newFace1Vertices.push(cut2.id);

    for (let j = edge2Idx + 1; j < numVertices; j++) {
      newFace2Vertices.push(face.vertices[j]);
    }
    for (let j = edge1Idx + 1; j <= edge2Idx; j++) {
      newFace2Vertices.push(face.vertices[j]);
    }
    newFace2Vertices.push(cut2.id);
    newFace2Vertices.push(cut1.id);

    // Create new faces
    const newFace1: Face = {
      id: nextFaceId++,
      vertices: newFace1Vertices,
      neighbors: [nextFaceId], // Will be the second new face
      color: 0,
    };

    const newFace2: Face = {
      id: nextFaceId - 1,
      vertices: newFace2Vertices,
      neighbors: [nextFaceId - 2], // The first new face
      color: 0,
    };

    // Replace old face with two new faces
    faces[faceIdx] = newFace1;
    faces.push(newFace2);
  }

  // Apply graph coloring (greedy 4-coloring for planar graphs)
  colorFaces(faces);

  return {
    vertices,
    edges,
    faces,
    width,
    height,
  };
}

/**
 * Greedy graph coloring algorithm
 * Planar graphs are 4-colorable (by the Four Color Theorem)
 */
function colorFaces(faces: Face[]) {
  faces.forEach(face => {
    const neighborColors = new Set(
      face.neighbors.map(nId => {
        const neighbor = faces.find(f => f.id === nId);
        return neighbor ? neighbor.color : -1;
      })
    );

    // Find smallest color not used by neighbors
    for (let color = 0; color < 4; color++) {
      if (!neighborColors.has(color)) {
        face.color = color;
        break;
      }
    }
  });
}

/**
 * Compute centroid of a face (average of vertex positions)
 */
export function faceCentroid(face: Face, vertices: Vertex[]): { x: number; y: number } {
  let sumX = 0;
  let sumY = 0;
  for (const vId of face.vertices) {
    const v = vertices.find(vertex => vertex.id === vId);
    if (v) {
      sumX += v.x;
      sumY += v.y;
    }
  }
  return {
    x: sumX / face.vertices.length,
    y: sumY / face.vertices.length,
  };
}
