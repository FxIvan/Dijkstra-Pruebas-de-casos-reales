# Dijkstra — Pruebas de casos reales

Comparación entre cuatro implementaciones para encontrar el camino de menor costo en un grafo con pesos:

| Implementación | Complejidad | Correcto |
|---|---|---|
| BFS (junior) | O(V + E) | ✗ (ignora pesos) |
| DFS fuerza bruta | O(V!) | ✓ (impracticable para grafos grandes) |
| Dijkstra + `.sort()` | O(V² log V) | ✓ |
| **Dijkstra + MinHeap** | **O((V + E) log V)** | ✓ |

---

## Resultados por caso de uso

### 1. Navegación y mapas — Red de subte de Buenos Aires

Ruta entre **Plaza de Mayo** y **Florida** sobre la red de líneas A, B y C.
![Grafo subte](photo/subte_buenos_aires_grafo_small.png)

![Navegación y mapas](photo/NAVEGACION-MAPAS.png)

---

### 2. Redes de computadoras — Protocolo OSPF

Ruta mínima entre routers **R1 → R7**. Dijkstra elige `R1→R4→R5→R7` (costo 19), la ruta con menos saltos no es la más barata.

Grafo
![Grafo redes](photo/ospf_topologia.png)

![Redes de computadoras](photo/REDES-COMPUTADORAS.png)

---

### 3. Videojuegos — Pathfinding en mapa de RPG

Ruta de **Aldea** a **Castillo**. Dijkstra evita cruzar por la Montaña (costo 16) y toma el Camino del Rey.

![Videojuegos](photo/VIDEOJUEGOS.png)

---

### 4. Telecomunicaciones — Ruteo de llamadas VoIP

Ruta de menor latencia entre **SW-BuenosAires** y **SW-Mendoza**. Costo óptimo: 42 ms  (`BsAs→Rosario→Córdoba→Mendoza`).

![Telecomunicaciones](photo/TELECOMUNICACIONES.png)

---

### 5. Bioinformática — Rutas metabólicas en *E. coli*

Ruta de **Glucosa** a **Piruvato** por la vía glucolítica. Costo óptimo: 14.

![Bioinformática](photo/BIOINFORMATICA.png)

---

### 6. Logística — Red de distribución e-commerce

Ruta de menor costo entre **CD-BuenosAires** y **Depósito-Salta**. Costo óptimo: $85 (`BsAs→Rosario→Córdoba→Tucumán→Salta`).

![Logística](photo/LOGISTICA.png)

---

### 7. Benchmarks — Rendimiento por tamaño de grafo (densidad 30%)

Comparación de tiempo promedio entre las cuatro implementaciones con grafos de 50 a 1000 nodos. DFS se omite a partir de grafos medianos por ser exponencial.

![Benchmarks](photo/BENCHMARKS.png)

---

### Resumen general

![Resumen](photo/RESUMEN.png)

---

## Algoritmo de Dijkstra (MinHeap)

```js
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
```
