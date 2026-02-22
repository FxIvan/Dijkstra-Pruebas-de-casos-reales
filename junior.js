/**
 * junior.js
 *
 * Implementaciones típicas de un desarrollador junior para encontrar
 * el camino de menor costo en un grafo con pesos.
 *
 * Misma interfaz que dijkstra.js: reciben (graph, start, end)
 * y devuelven { cost, path }.
 *
 * ─────────────────────────────────────────────────────────────────────
 * bfs(graph, start, end)
 *   BFS clásico. Encuentra el camino con menos SALTOS, no menor costo.
 *   Complejidad: O(V + E) — rápido pero resultados incorrectos con pesos.
 *
 * dfs(graph, start, end)
 *   DFS que explora todos los caminos y se queda con el de menor costo.
 *   Complejidad: O(V!) — correcto pero impracticable para grafos grandes.
 *
 * dijkstraWithSort(graph, start, end)
 *   Dijkstra sin MinHeap. Usa un array con .sort() en cada iteración.
 *   Complejidad: O(V² log V) — correcto pero más lento que el óptimo.
 * ─────────────────────────────────────────────────────────────────────
 */

// ─────────────────────────────────────────────────────────────────────
// BFS — minimiza saltos, ignora pesos
// ─────────────────────────────────────────────────────────────────────

function bfs(graph, start, end) {
  if (start === end) return { cost: 0, path: [start] };

  const visited = new Set([start]);
  // Cola: [nodo, camino recorrido, costo acumulado]
  const queue = [[start, [start], 0]];

  while (queue.length > 0) {
    const [current, path, cost] = queue.shift();

    for (const [neighbor, weight] of Object.entries(graph[current] || {})) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);

      const newPath = [...path, neighbor];
      const newCost = cost + weight;

      if (neighbor === end) return { cost: newCost, path: newPath };

      queue.push([neighbor, newPath, newCost]);
    }
  }

  return { cost: Infinity, path: [] };
}

// ─────────────────────────────────────────────────────────────────────
// DFS — fuerza bruta, explora todos los caminos
// ─────────────────────────────────────────────────────────────────────

function dfs(graph, start, end) {
  if (start === end) return { cost: 0, path: [start] };

  let bestCost = Infinity;
  let bestPath = [];

  function explore(current, path, cost, visited) {
    if (current === end) {
      if (cost < bestCost) {
        bestCost = cost;
        bestPath = [...path];
      }
      return;
    }

    for (const [neighbor, weight] of Object.entries(graph[current] || {})) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      path.push(neighbor);
      explore(neighbor, path, cost + weight, visited);
      path.pop();
      visited.delete(neighbor);
    }
  }

  explore(start, [start], 0, new Set([start]));
  return { cost: bestCost, path: bestPath };
}

// ─────────────────────────────────────────────────────────────────────
// Dijkstra con .sort() — correcto, pero O(V² log V)
// ─────────────────────────────────────────────────────────────────────

function dijkstraWithSort(graph, start, end) {
  const dist = {};
  const prev = {};

  for (const node of Object.keys(graph)) {
    dist[node] = Infinity;
    prev[node] = null;
  }
  dist[start] = 0;

  let queue = Object.keys(graph);

  while (queue.length > 0) {
    // Re-ordena todo el array en cada iteración — el problema
    queue.sort((a, b) => dist[a] - dist[b]);
    const u = queue.shift();

    if (u === end) break;
    if (dist[u] === Infinity) break;

    for (const [v, weight] of Object.entries(graph[u] || {})) {
      const alt = dist[u] + weight;
      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = u;
      }
    }
  }

  if (dist[end] === Infinity) return { cost: Infinity, path: [] };

  const path = [];
  let cur = end;
  while (cur !== null) {
    path.unshift(cur);
    cur = prev[cur];
  }

  return { cost: dist[end], path };
}

module.exports = { bfs, dfs, dijkstraWithSort };