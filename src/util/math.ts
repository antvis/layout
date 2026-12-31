import { Graph } from '@antv/graphlib';
import { isNumber } from '@antv/util';
import type { Matrix, NodeData, PointObject } from '../types';
import { isArray } from './array';
import type { GraphLib } from '../model/data';

/**
 * Floyd-Warshall algorithm to find shortest paths (but with no negative cycles).
 */
export const floydWarshall = (adjMatrix: Matrix): Matrix => {
  // initialize
  const n = adjMatrix.length;
  const dist = Array.from({ length: n }, () => new Array(n));

  for (let i = 0; i < n; i++) {
    const row = adjMatrix[i];
    const drow = dist[i];
    for (let j = 0; j < n; j++) {
      drow[j] = i === j ? 0 : row[j] > 0 ? row[j] : Infinity;
    }
  }

  // floyd
  for (let k = 0; k < n; k++) {
    const dk = dist[k];
    for (let i = 0; i < n; i++) {
      const di = dist[i];
      const dik = di[k];
      if (dik === Infinity) continue;

      for (let j = 0; j < n; j++) {
        const dkj = dk[j];
        if (dkj === Infinity) continue;

        const next = dik + dkj;
        if (next < di[j]) {
          di[j] = next;
        }
      }
    }
  }
  return dist;
};

/**
 * Get the adjacency matrix of the graph model.
 */
export const getAdjMatrix = (model: GraphLib, directed: boolean): Matrix => {
  const n = model.nodeCount();
  const matrix: Matrix = Array.from({ length: n }, () => new Array(n));

  // map node with index in data.nodes
  const nodeMap: { [key: string]: number } = {};

  let i = 0;
  model.forEachNode((node) => {
    nodeMap[node.id] = i++;
  });

  model.forEachEdge((e) => {
    const sIndex = nodeMap[e.source];
    const tIndex = nodeMap[e.target];
    if (sIndex === undefined || tIndex === undefined) return;

    matrix[sIndex][tIndex] = 1;
    if (!directed) {
      matrix[tIndex][sIndex] = 1;
    }
  });
  return matrix;
};

/**
 * Get the adjacency list of the graph model.
 */
export const getAdjList = (model: GraphLib, directed: boolean): Matrix => {
  const n = model.nodeCount();
  const adjList: Matrix = Array.from({ length: n }, () => [] as number[]);

  // map node with index
  const nodeMap: Record<string, number> = {};
  let idx = 0;
  model.forEachNode((node) => {
    nodeMap[node.id] = idx++;
  });

  model.forEachEdge((e) => {
    const s = nodeMap[e.source];
    const t = nodeMap[e.target];
    if (s == null || t == null) return;

    adjList[s].push(t);
    if (!directed) adjList[t].push(s);
  });

  return adjList;
};

/**
 * scale matrix
 * @param matrix [ [], [], [] ]
 * @param ratio
 */
export const scaleMatrix = (matrix: Matrix, ratio: number) => {
  const n = matrix.length;
  const result = new Array(n);

  for (let i = 0; i < n; i++) {
    const row = matrix[i];
    const m = row.length;
    const newRow = new Array(m);

    for (let j = 0; j < m; j++) {
      newRow[j] = row[j] * ratio;
    }
    result[i] = newRow;
  }

  return result;
};

/**
 * calculate the bounding box for the nodes according to their x, y, and size
 * @param nodes nodes in the layout
 * @returns
 */
export const getLayoutBBox = (nodes: NodeData[]) => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  nodes.forEach((node) => {
    let size = node.data.size;
    if (isArray(size)) {
      if (size.length === 1) size = [size[0], size[0]];
    } else if (size === undefined || isNaN(size as any)) {
      size = [30, 30];
    } else if (isNumber(size)) {
      size = [size, size];
    }

    const halfSize = [size[0] / 2, size[1] / 2];
    const left = node.data.x - halfSize[0];
    const right = node.data.x + halfSize[0];
    const top = node.data.y - halfSize[1];
    const bottom = node.data.y + halfSize[1];

    if (minX > left) minX = left;
    if (minY > top) minY = top;
    if (maxX < right) maxX = right;
    if (maxY < bottom) maxY = bottom;
  });
  return { minX, minY, maxX, maxY };
};

/**
 * calculate the euclidean distance form p1 to p2
 * @param p1
 * @param p2
 * @returns
 */
export const getEuclideanDistance = (p1: PointObject, p2: PointObject) =>
  Math.sqrt((p1.x - p2.x) * (p1.x - p2.x) + (p1.y - p2.y) * (p1.y - p2.y));

/**
 * Depth first search begin from nodes in graphCore data.
 * @param graphCore graphlib data structure
 * @param nodes begin nodes
 * @param fn will be called while visiting each node
 * @param mode 'TB' - visit from top to bottom; 'BT' - visit from bottom to top;
 * @returns
 */
export const graphTreeDfs = (
  graph: Graph<any, any>,
  nodes: NodeData[],
  fn: (n: NodeData) => void,
  mode: 'TB' | 'BT' = 'TB',
  treeKey: string,
  stopFns: {
    stopBranchFn?: (node: NodeData) => boolean;
    stopAllFn?: (node: NodeData) => boolean;
  } = {},
) => {
  if (!nodes?.length) return;
  const { stopBranchFn, stopAllFn } = stopFns;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!graph.hasNode(node.id)) continue;
    if (stopBranchFn?.(node)) continue; // Stop this branch
    if (stopAllFn?.(node)) return; // Stop all
    if (mode === 'TB') fn(node); // Traverse from top to bottom
    graphTreeDfs(
      graph,
      graph.getChildren(node.id, treeKey),
      fn,
      mode,
      treeKey,
      stopFns,
    );
    if (mode !== 'TB') fn(node); // Traverse from bottom to top
  }
};

/**
 * All-pairs shortest paths for the unit-weight adjacency lists used by MDS
 * and radial layouts. Keep the existing name for callers of this utility.
 */
export function johnson(adjList: Matrix): Matrix {
  const n = adjList.length;
  const distances: Matrix = new Array(n);
  const queue = new Uint32Array(n);

  for (let source = 0; source < n; source++) {
    const dist = new Array<number>(n).fill(Infinity);
    distances[source] = dist;
    dist[source] = 0;
    queue[0] = source;
    let tail = 1;

    // Every edge costs one hop, so BFS discovers each node at its shortest
    // distance. Mark it on enqueue to keep the queue bounded by n.
    for (let head = 0; head < tail; head++) {
      const node = queue[head];
      const neighbors = adjList[node];
      for (let i = 0; i < neighbors.length; i++) {
        const next = neighbors[i];
        if (dist[next] === Infinity) {
          dist[next] = dist[node] + 1;
          queue[tail++] = next;
        }
      }
    }
  }

  return distances;
}
