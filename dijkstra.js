/**
 * dijkstra.js
 *
 * Implementación óptima del algoritmo de Dijkstra con MinHeap.
 * Complejidad: O((V + E) log V)
 */

class MinHeap {
  constructor() { this.heap = []; }
  get size() { return this.heap.length; }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.heap[parent][0] <= this.heap[i][0]) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.heap[l][0] < this.heap[smallest][0]) smallest = l;
      if (r < n && this.heap[r][0] < this.heap[smallest][0]) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

/**
 * Recibe un grafo como objeto { nodo: { vecino: peso } }
 * y devuelve la distancia mínima y el camino entre start y end.
 */
function dijkstra(graph, start, end) {
  const nodes = Object.keys(graph);
  const idx   = Object.fromEntries(nodes.map((n, i) => [n, i]));
  const n     = nodes.length;

  const adjList = Array.from({ length: n }, () => []);
  for (const [from, neighbors] of Object.entries(graph)) {
    for (const [to, weight] of Object.entries(neighbors)) {
      adjList[idx[from]].push([idx[to], weight]);
    }
  }

  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  dist[idx[start]] = 0;

  const pq = new MinHeap();
  pq.push([0, idx[start]]);

  while (pq.size > 0) {
    const [d, u] = pq.pop();
    if (d > dist[u]) continue;
    for (const [v, weight] of adjList[u]) {
      const newDist = dist[u] + weight;
      if (newDist < dist[v]) {
        dist[v] = newDist;
        prev[v] = u;
        pq.push([newDist, v]);
      }
    }
  }

  // Reconstruir camino
  const endIdx = idx[end];
  if (dist[endIdx] === Infinity) return { cost: Infinity, path: [] };

  const path = [];
  let cur = endIdx;
  while (cur !== -1) {
    path.unshift(nodes[cur]);
    cur = prev[cur];
  }

  return { cost: dist[endIdx], path };
}

/**
 * Helpers para construir grafos
 */
function createGraph() { return {}; }

function addEdge(graph, from, to, weight) {
  if (!graph[from]) graph[from] = {};
  if (!graph[to])   graph[to]   = {};
  graph[from][to] = weight;
  graph[to][from] = weight;
}

function addDirectedEdge(graph, from, to, weight) {
  if (!graph[from]) graph[from] = {};
  if (!graph[to])   graph[to]   = {};
  graph[from][to] = weight;
}

module.exports = { dijkstra, createGraph, addEdge, addDirectedEdge };
