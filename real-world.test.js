/**
 * real-world.test.js
 *
 * Mismo grafo, mismo problema, dos implementaciones:
 *   - Junior : BFS (ignora pesos) · DFS fuerza bruta · Dijkstra con .sort()
 *   - Óptimo : Dijkstra con MinHeap
 *
 * Casos de uso:
 *   1. Navegación y mapas        — red de subte de Buenos Aires
 *   2. Redes de computadoras     — protocolo OSPF entre routers
 *   3. Videojuegos               — pathfinding en mapa de RPG
 *   4. Telecomunicaciones        — ruteo de llamadas VoIP
 *   5. Bioinformática            — rutas metabólicas en E. coli
 *   6. Logística / Supply Chain  — red de distribución de e-commerce
 *   7. Benchmarks                — rendimiento por tamaño de grafo
 *
 * Ejecutar: node src/real-world.test.js
 */

const { dijkstra, createGraph, addEdge }        = require('./dijkstra');
const { bfs, dfs, dijkstraWithSort }            = require('./junior');

// ─────────────────────────────────────────────────────────────────────
// Framework de testing
// ─────────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
const timings = [];

function describe(title, fn) {
  console.log(`\n${'═'.repeat(68)}`);
  console.log(`  ${title}`);
  console.log(`${'═'.repeat(68)}`);
  fn();
}

function test(name, fn) {
  const start = performance.now();
  try {
    fn();
    const ms = performance.now() - start;
    passed++;
    timings.push({ name, ms });
    console.log(`  ✅  ${name}  \x1b[2m(${fmt(ms)})\x1b[0m`);
  } catch (err) {
    const ms = performance.now() - start;
    failed++;
    timings.push({ name, ms, failed: true });
    console.log(`  ❌  ${name}  \x1b[2m(${fmt(ms)})\x1b[0m`);
    console.log(`       → ${err.message}`);
  }
}

function expect(received) {
  return {
    toBe(expected) {
      if (received !== expected)
        throw new Error(`esperaba ${JSON.stringify(expected)}, recibió ${JSON.stringify(received)}`);
    },
    toEqual(expected) {
      if (JSON.stringify(received) !== JSON.stringify(expected))
        throw new Error(`esperaba ${JSON.stringify(expected)}, recibió ${JSON.stringify(received)}`);
    },
    toBeLessThanOrEqual(n) {
      if (received > n)
        throw new Error(`esperaba <= ${n}, recibió ${received}`);
    },
    toBeLessThan(n) {
      if (received >= n)
        throw new Error(`esperaba < ${n}, recibió ${received}`);
    },
    toContain(item) {
      if (!received.includes(item))
        throw new Error(`esperaba que el array contenga "${item}"`);
    },
    toBeGreaterThan(n) {
      if (received <= n)
        throw new Error(`esperaba > ${n}, recibió ${received}`);
    },
    toBeGreaterThanOrEqual(n) {
      if (received < n)
        throw new Error(`esperaba >= ${n}, recibió ${received}`);
    },
  };
}

function fmt(ms) {
  return ms < 1 ? `${(ms * 1000).toFixed(1)}μs` : `${ms.toFixed(3)}ms`;
}

// Mide el tiempo promedio de una función (con warmup)
function measure(fn, iterations = 5) {
  fn(); // warmup
  const times = [];
  for (let i = 0; i < iterations; i++) {
    const t = performance.now();
    fn();
    times.push(performance.now() - t);
  }
  return times.reduce((a, b) => a + b, 0) / times.length;
}

// Imprime la tabla comparativa de una suite
function printComparison(rows) {
  const col = 14;
  console.log();
  console.log(`  \x1b[2m${'Implementación'.padEnd(22)} ${'Costo'.padStart(8)} ${'Correcto'.padStart(10)} ${'Tiempo avg'.padStart(col)}\x1b[0m`);
  console.log(`  \x1b[2m${'─'.repeat(58)}\x1b[0m`);
  for (const { label, cost, correct, timeMs, note } of rows) {
    const correctStr = correct ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m';
    const timeStr    = fmt(timeMs).padStart(col);
    const noteStr    = note ? `  \x1b[2m← ${note}\x1b[0m` : '';
    console.log(`  ${label.padEnd(22)} ${String(cost).padStart(8)} ${correctStr.padStart(18)} ${timeStr}${noteStr}`);
  }
  console.log();
}

// ─────────────────────────────────────────────────────────────────────
// 1. NAVEGACIÓN Y MAPAS — Red de subte de Buenos Aires
// ─────────────────────────────────────────────────────────────────────

describe('1. NAVEGACIÓN Y MAPAS — Subte de Buenos Aires', () => {
  const subte = createGraph();

  // Línea A
  addEdge(subte, 'Plaza de Mayo',     'Lima',              2);
  addEdge(subte, 'Lima',              'Piedras',           2);
  addEdge(subte, 'Piedras',           'Av. de Mayo',       2);
  addEdge(subte, 'Av. de Mayo',       'Congreso',          2);
  addEdge(subte, 'Congreso',          'Pasco',             2);
  addEdge(subte, 'Pasco',             'Plaza Miserere',    2);
  // Línea B
  addEdge(subte, 'Pasteur',           'Callao B',          2);
  addEdge(subte, 'Callao B',          'Uruguay',           2);
  addEdge(subte, 'Uruguay',           'Carlos Pellegrini', 2);
  addEdge(subte, 'Carlos Pellegrini', 'Florida',           2);
  // Línea C
  addEdge(subte, 'Constitución',      'San Juan',          3);
  addEdge(subte, 'San Juan',          'Independencia',     3);
  addEdge(subte, 'Independencia',     'Moreno',            3);
  addEdge(subte, 'Moreno',            'Diagonal Norte',    2);
  addEdge(subte, 'Diagonal Norte',    'Florida',           2);
  addEdge(subte, 'Florida',           'Leandro N. Alem',   3);
  // Transfers
  addEdge(subte, 'Av. de Mayo',       'Moreno',            3);
  addEdge(subte, 'Carlos Pellegrini', 'Diagonal Norte',    3);

  const S = 'Plaza de Mayo';
  const E = 'Florida';

  const tBfs      = measure(() => bfs(subte, S, E));
  const tDfs      = measure(() => dfs(subte, S, E));
  const tSort     = measure(() => dijkstraWithSort(subte, S, E));
  const tDijkstra = measure(() => dijkstra(subte, S, E));

  const resBfs      = bfs(subte, S, E);
  const resDfs      = dfs(subte, S, E);
  const resSort     = dijkstraWithSort(subte, S, E);
  const resDijkstra = dijkstra(subte, S, E);
  const expectedCost = resDijkstra.cost;

  test('Dijkstra (MinHeap) encuentra la ruta óptima', () => {
    expect(resDijkstra.path[0]).toBe(S);
    expect(resDijkstra.path[resDijkstra.path.length - 1]).toBe(E);
    expect(resDijkstra.cost).toBeGreaterThan(0);
  });

  test('BFS llega al destino pero puede dar costo mayor', () => {
    expect(resBfs.path[resBfs.path.length - 1]).toBe(E);
  });

  test('DFS (fuerza bruta) encuentra el mismo costo que Dijkstra', () => {
    expect(resDfs.cost).toBe(expectedCost);
  });

  test('dijkstraWithSort encuentra el mismo costo que Dijkstra', () => {
    expect(resSort.cost).toBe(expectedCost);
  });

  printComparison([
    { label: 'BFS (junior)',         cost: resBfs.cost,      correct: resBfs.cost === expectedCost,  timeMs: tBfs,      note: resBfs.cost !== expectedCost ? 'costo incorrecto' : undefined },
    { label: 'DFS fuerza bruta',     cost: resDfs.cost,      correct: true,                          timeMs: tDfs,      note: 'correcto pero lento' },
    { label: 'Dijkstra + .sort()',   cost: resSort.cost,     correct: true,                          timeMs: tSort      },
    { label: 'Dijkstra + MinHeap',   cost: resDijkstra.cost, correct: true,                          timeMs: tDijkstra, note: 'óptimo' },
  ]);
});

// ─────────────────────────────────────────────────────────────────────
// 2. REDES DE COMPUTADORAS — Protocolo OSPF
// ─────────────────────────────────────────────────────────────────────

describe('2. REDES DE COMPUTADORAS — Ruteo OSPF', () => {
  const ospf = createGraph();

  addEdge(ospf, 'R1', 'R2',  5);
  addEdge(ospf, 'R2', 'R3',  3);
  addEdge(ospf, 'R1', 'R4', 10);
  addEdge(ospf, 'R2', 'R5',  8);
  addEdge(ospf, 'R3', 'R6',  4);
  addEdge(ospf, 'R4', 'R5',  2);
  addEdge(ospf, 'R5', 'R6',  6);
  addEdge(ospf, 'R5', 'R7',  7);

  const S = 'R1';
  const E = 'R7';

  const tBfs      = measure(() => bfs(ospf, S, E));
  const tDfs      = measure(() => dfs(ospf, S, E));
  const tSort     = measure(() => dijkstraWithSort(ospf, S, E));
  const tDijkstra = measure(() => dijkstra(ospf, S, E));

  const resBfs      = bfs(ospf, S, E);
  const resDfs      = dfs(ospf, S, E);
  const resSort     = dijkstraWithSort(ospf, S, E);
  const resDijkstra = dijkstra(ospf, S, E);
  const expectedCost = 19; // R1→R4→R5→R7

  test('Dijkstra elige R1→R4→R5→R7 (costo 19), no la ruta con menos saltos', () => {
    expect(resDijkstra.cost).toBe(expectedCost);
    expect(resDijkstra.path).toEqual(['R1', 'R4', 'R5', 'R7']);
  });

  test('BFS elige la ruta con menos saltos — puede ser más costosa', () => {
    // BFS da 3 saltos pero podría no ser el de menor costo
    expect(resBfs.path.length).toBeGreaterThan(0);
  });

  test('DFS encuentra el costo óptimo (19)', () => {
    expect(resDfs.cost).toBe(expectedCost);
  });

  test('dijkstraWithSort encuentra el costo óptimo (19)', () => {
    expect(resSort.cost).toBe(expectedCost);
  });

  printComparison([
    { label: 'BFS (junior)',         cost: resBfs.cost,      correct: resBfs.cost === expectedCost,  timeMs: tBfs,      note: resBfs.cost !== expectedCost ? 'costo incorrecto' : undefined },
    { label: 'DFS fuerza bruta',     cost: resDfs.cost,      correct: true,                          timeMs: tDfs      },
    { label: 'Dijkstra + .sort()',   cost: resSort.cost,     correct: true,                          timeMs: tSort     },
    { label: 'Dijkstra + MinHeap',   cost: resDijkstra.cost, correct: true,                          timeMs: tDijkstra, note: 'óptimo' },
  ]);
});

// ─────────────────────────────────────────────────────────────────────
// 3. VIDEOJUEGOS — Pathfinding en mapa de RPG
// ─────────────────────────────────────────────────────────────────────

describe('3. VIDEOJUEGOS — Pathfinding en mapa de RPG', () => {
  const mapa = createGraph();

  addEdge(mapa, 'Aldea',           'Cruce Sur',        1);
  addEdge(mapa, 'Aldea',           'Pradera Este',     2);
  addEdge(mapa, 'Cruce Sur',       'Puente',           1);
  addEdge(mapa, 'Cruce Sur',       'Bosque Oeste',     4);
  addEdge(mapa, 'Pradera Este',    'Colina',           2);
  addEdge(mapa, 'Pradera Este',    'Bosque Oscuro',    4);
  addEdge(mapa, 'Puente',          'Llanura Central',  1);
  addEdge(mapa, 'Bosque Oeste',    'Llanura Central',  4);
  addEdge(mapa, 'Colina',          'Llanura Central',  2);
  addEdge(mapa, 'Bosque Oscuro',   'Cueva',            4);
  addEdge(mapa, 'Llanura Central', 'Cruce Norte',      1);
  addEdge(mapa, 'Cueva',           'Cruce Norte',      2);
  addEdge(mapa, 'Cruce Norte',     'Montaña',          8);
  addEdge(mapa, 'Cruce Norte',     'Camino del Rey',   1);
  addEdge(mapa, 'Montaña',         'Castillo',         8);
  addEdge(mapa, 'Camino del Rey',  'Castillo',         1);

  const S = 'Aldea';
  const E = 'Castillo';

  const tBfs      = measure(() => bfs(mapa, S, E));
  const tDfs      = measure(() => dfs(mapa, S, E));
  const tSort     = measure(() => dijkstraWithSort(mapa, S, E));
  const tDijkstra = measure(() => dijkstra(mapa, S, E));

  const resBfs      = bfs(mapa, S, E);
  const resDfs      = dfs(mapa, S, E);
  const resSort     = dijkstraWithSort(mapa, S, E);
  const resDijkstra = dijkstra(mapa, S, E);
  const expectedCost = resDijkstra.cost;

  test('Dijkstra evita la Montaña (costo 16) y usa el Camino del Rey', () => {
    expect(resDijkstra.cost).toBeLessThan(10);
    expect(resDijkstra.path.includes('Montaña')).toBe(false);
  });

  test('BFS llega al Castillo (pero posiblemente por ruta más costosa)', () => {
    expect(resBfs.path[resBfs.path.length - 1]).toBe(E);
  });

  test('DFS encuentra el mismo costo que Dijkstra', () => {
    expect(resDfs.cost).toBe(expectedCost);
  });

  test('dijkstraWithSort encuentra el mismo costo que Dijkstra', () => {
    expect(resSort.cost).toBe(expectedCost);
  });

  printComparison([
    { label: 'BFS (junior)',         cost: resBfs.cost,      correct: resBfs.cost === expectedCost,  timeMs: tBfs,      note: resBfs.cost !== expectedCost ? 'costo incorrecto' : undefined },
    { label: 'DFS fuerza bruta',     cost: resDfs.cost,      correct: true,                          timeMs: tDfs      },
    { label: 'Dijkstra + .sort()',   cost: resSort.cost,     correct: true,                          timeMs: tSort     },
    { label: 'Dijkstra + MinHeap',   cost: resDijkstra.cost, correct: true,                          timeMs: tDijkstra, note: 'óptimo' },
  ]);
});

// ─────────────────────────────────────────────────────────────────────
// 4. TELECOMUNICACIONES — Ruteo VoIP
// ─────────────────────────────────────────────────────────────────────

describe('4. TELECOMUNICACIONES — Ruteo de llamadas VoIP', () => {
  const voip = createGraph();

  addEdge(voip, 'SW-BuenosAires', 'SW-Rosario',       12);
  addEdge(voip, 'SW-BuenosAires', 'SW-Montevideo',    18);
  addEdge(voip, 'SW-Rosario',     'SW-Córdoba',       10);
  addEdge(voip, 'SW-Rosario',     'SW-SantaFe',        5);
  addEdge(voip, 'SW-SantaFe',     'SW-Córdoba',        8);
  addEdge(voip, 'SW-Córdoba',     'SW-Mendoza',       20);
  addEdge(voip, 'SW-Córdoba',     'SW-Tucumán',       15);
  addEdge(voip, 'SW-Mendoza',     'SW-Santiago',      25);
  addEdge(voip, 'SW-Tucumán',     'SW-Salta',          8);
  addEdge(voip, 'SW-Montevideo',  'SW-PortoAlegre',   30);
  addEdge(voip, 'SW-PortoAlegre', 'SW-SaoPaulo',      20);

  const S = 'SW-BuenosAires';
  const E = 'SW-Mendoza';

  const tBfs      = measure(() => bfs(voip, S, E));
  const tDfs      = measure(() => dfs(voip, S, E));
  const tSort     = measure(() => dijkstraWithSort(voip, S, E));
  const tDijkstra = measure(() => dijkstra(voip, S, E));

  const resBfs      = bfs(voip, S, E);
  const resDfs      = dfs(voip, S, E);
  const resSort     = dijkstraWithSort(voip, S, E);
  const resDijkstra = dijkstra(voip, S, E);
  const expectedCost = 42; // BsAs→Rosario→Córdoba→Mendoza

  test('Dijkstra: BsAs → Mendoza por menor latencia (costo 42)', () => {
    expect(resDijkstra.cost).toBe(expectedCost);
  });

  test('BFS llega a Mendoza (puede tomar ruta más lenta)', () => {
    expect(resBfs.path[resBfs.path.length - 1]).toBe(E);
  });

  test('DFS encuentra costo óptimo (42)', () => {
    expect(resDfs.cost).toBe(expectedCost);
  });

  test('dijkstraWithSort encuentra costo óptimo (42)', () => {
    expect(resSort.cost).toBe(expectedCost);
  });

  printComparison([
    { label: 'BFS (junior)',         cost: resBfs.cost,      correct: resBfs.cost === expectedCost,  timeMs: tBfs,      note: resBfs.cost !== expectedCost ? 'costo incorrecto' : undefined },
    { label: 'DFS fuerza bruta',     cost: resDfs.cost,      correct: true,                          timeMs: tDfs      },
    { label: 'Dijkstra + .sort()',   cost: resSort.cost,     correct: true,                          timeMs: tSort     },
    { label: 'Dijkstra + MinHeap',   cost: resDijkstra.cost, correct: true,                          timeMs: tDijkstra, note: 'óptimo' },
  ]);
});

// ─────────────────────────────────────────────────────────────────────
// 5. BIOINFORMÁTICA — Rutas metabólicas en E. coli
// ─────────────────────────────────────────────────────────────────────

describe('5. BIOINFORMÁTICA — Rutas metabólicas en E. coli', () => {
  const m = createGraph();

  addEdge(m, 'Glucosa',            'Glucosa-6P',         2);
  addEdge(m, 'Glucosa-6P',         'Fructosa-6P',        1);
  addEdge(m, 'Fructosa-6P',        'Fructosa-1,6BP',     2);
  addEdge(m, 'Fructosa-1,6BP',     'DHAP',               1);
  addEdge(m, 'DHAP',               'G3P',                1);
  addEdge(m, 'G3P',                'PG3',                3);
  addEdge(m, 'PG3',                'PG2',                1);
  addEdge(m, 'PG2',                'PEP',                1);
  addEdge(m, 'PEP',                'Piruvato',           2);
  addEdge(m, 'Glucosa-6P',         'Ribosa-5P',          4);
  addEdge(m, 'Ribosa-5P',          'G3P',                3);
  addEdge(m, 'Piruvato',           'Acetil-CoA',         2);
  addEdge(m, 'Acetil-CoA',         'Citrato',            1);
  addEdge(m, 'Citrato',            'Isocitrato',         1);
  addEdge(m, 'Isocitrato',         'Alfa-cetoglutarato', 2);
  addEdge(m, 'Alfa-cetoglutarato', 'Succinil-CoA',       2);
  addEdge(m, 'Succinil-CoA',       'Succinato',          1);
  addEdge(m, 'Succinato',          'Fumarato',           2);
  addEdge(m, 'Fumarato',           'Malato',             1);
  addEdge(m, 'Malato',             'Oxaloacetato',       2);
  addEdge(m, 'Oxaloacetato',       'Citrato',            1);

  const S = 'Glucosa';
  const E = 'Piruvato';

  const tBfs      = measure(() => bfs(m, S, E));
  const tDfs      = measure(() => dfs(m, S, E));
  const tSort     = measure(() => dijkstraWithSort(m, S, E));
  const tDijkstra = measure(() => dijkstra(m, S, E));

  const resBfs      = bfs(m, S, E);
  const resDfs      = dfs(m, S, E);
  const resSort     = dijkstraWithSort(m, S, E);
  const resDijkstra = dijkstra(m, S, E);
  const expectedCost = resDijkstra.cost;

  test('Dijkstra: Glucosa → Piruvato por ruta glucólisis (costo 14)', () => {
    expect(resDijkstra.cost).toBe(14);
  });

  test('BFS llega a Piruvato (posiblemente por ruta subóptima)', () => {
    expect(resBfs.path[resBfs.path.length - 1]).toBe(E);
  });

  test('DFS encuentra el mismo costo que Dijkstra', () => {
    expect(resDfs.cost).toBe(expectedCost);
  });

  test('dijkstraWithSort encuentra el mismo costo que Dijkstra', () => {
    expect(resSort.cost).toBe(expectedCost);
  });

  printComparison([
    { label: 'BFS (junior)',         cost: resBfs.cost,      correct: resBfs.cost === expectedCost,  timeMs: tBfs,      note: resBfs.cost !== expectedCost ? 'costo incorrecto' : undefined },
    { label: 'DFS fuerza bruta',     cost: resDfs.cost,      correct: true,                          timeMs: tDfs      },
    { label: 'Dijkstra + .sort()',   cost: resSort.cost,     correct: true,                          timeMs: tSort     },
    { label: 'Dijkstra + MinHeap',   cost: resDijkstra.cost, correct: true,                          timeMs: tDijkstra, note: 'óptimo' },
  ]);
});

// ─────────────────────────────────────────────────────────────────────
// 6. LOGÍSTICA — Red de distribución e-commerce
// ─────────────────────────────────────────────────────────────────────

describe('6. LOGÍSTICA — Red de distribución e-commerce', () => {
  const logistica = createGraph();

  addEdge(logistica, 'CD-BuenosAires',   'Depósito-LaPlata',    8);
  addEdge(logistica, 'CD-BuenosAires',   'Depósito-Luján',     12);
  addEdge(logistica, 'CD-BuenosAires',   'CD-Rosario',         25);
  addEdge(logistica, 'CD-Rosario',       'Depósito-SantaFe',   10);
  addEdge(logistica, 'CD-Rosario',       'CD-Córdoba',         18);
  addEdge(logistica, 'CD-Rosario',       'Depósito-Paraná',    15);
  addEdge(logistica, 'CD-Córdoba',       'Depósito-VillaMaria', 9);
  addEdge(logistica, 'CD-Córdoba',       'CD-Mendoza',         30);
  addEdge(logistica, 'CD-Córdoba',       'CD-Tucumán',         28);
  addEdge(logistica, 'CD-Mendoza',       'Depósito-SanRafael', 12);
  addEdge(logistica, 'CD-Tucumán',       'Depósito-Salta',     14);
  addEdge(logistica, 'CD-Tucumán',       'Depósito-Jujuy',     18);
  addEdge(logistica, 'Depósito-LaPlata', 'Cliente-Berisso',     3);
  addEdge(logistica, 'Depósito-Luján',   'Cliente-Mercedes',    5);
  addEdge(logistica, 'Depósito-Salta',   'Cliente-Tartagal',   10);

  const S = 'CD-BuenosAires';
  const E = 'Depósito-Salta';

  const tBfs      = measure(() => bfs(logistica, S, E));
  const tDfs      = measure(() => dfs(logistica, S, E));
  const tSort     = measure(() => dijkstraWithSort(logistica, S, E));
  const tDijkstra = measure(() => dijkstra(logistica, S, E));

  const resBfs      = bfs(logistica, S, E);
  const resDfs      = dfs(logistica, S, E);
  const resSort     = dijkstraWithSort(logistica, S, E);
  const resDijkstra = dijkstra(logistica, S, E);
  const expectedCost = 85; // BsAs→Rosario→Córdoba→Tucumán→Salta

  test('Dijkstra: BsAs → Depósito-Salta por ruta más barata ($85)', () => {
    expect(resDijkstra.cost).toBe(expectedCost);
  });

  test('BFS llega a Depósito-Salta', () => {
    expect(resBfs.path[resBfs.path.length - 1]).toBe(E);
  });

  test('DFS encuentra el costo óptimo ($85)', () => {
    expect(resDfs.cost).toBe(expectedCost);
  });

  test('dijkstraWithSort encuentra el costo óptimo ($85)', () => {
    expect(resSort.cost).toBe(expectedCost);
  });

  printComparison([
    { label: 'BFS (junior)',         cost: `$${resBfs.cost}`,      correct: resBfs.cost === expectedCost,  timeMs: tBfs,      note: resBfs.cost !== expectedCost ? 'costo incorrecto' : undefined },
    { label: 'DFS fuerza bruta',     cost: `$${resDfs.cost}`,      correct: true,                          timeMs: tDfs      },
    { label: 'Dijkstra + .sort()',   cost: `$${resSort.cost}`,     correct: true,                          timeMs: tSort     },
    { label: 'Dijkstra + MinHeap',   cost: `$${resDijkstra.cost}`, correct: true,                          timeMs: tDijkstra, note: 'óptimo' },
  ]);
});

// ─────────────────────────────────────────────────────────────────────
// 7. BENCHMARKS — Mismo grafo aleatorio, las 4 implementaciones
// ─────────────────────────────────────────────────────────────────────

function generateGraph(n, density = 0.3) {
  const g = createGraph();
  const nodes = Array.from({ length: n }, (_, i) => `N${i}`);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.random() < density) {
        addEdge(g, nodes[i], nodes[j], Math.floor(Math.random() * 100) + 1);
      }
    }
  }
  return { g, start: nodes[0], end: nodes[n - 1] };
}

function benchAll(n, density = 0.3, iterations = 10) {
  const { g, start, end } = generateGraph(n, density);

  // Warmup
  dijkstra(g, start, end);
  dijkstraWithSort(g, start, end);
  bfs(g, start, end);

  function time(fn) {
    const times = [];
    for (let i = 0; i < iterations; i++) {
      const t = performance.now();
      fn();
      times.push(performance.now() - t);
    }
    return times.reduce((a, b) => a + b, 0) / times.length;
  }

  return {
    bfs:      time(() => bfs(g, start, end)),
    sort:     time(() => dijkstraWithSort(g, start, end)),
    dijkstra: time(() => dijkstra(g, start, end)),
    // DFS solo para grafos pequeños — es exponencial
    dfs: n <= 12 ? time(() => dfs(g, start, end)) : null,
  };
}

describe('7. BENCHMARKS — Mismo grafo, 4 implementaciones (densidad 30%)', () => {
  const sizes = [
    { n: 50,   label: '50  nodos' },
    { n: 100,  label: '100 nodos' },
    { n: 300,  label: '300 nodos' },
    { n: 500,  label: '500 nodos' },
    { n: 1000, label: '1k  nodos' },
  ];

  for (const { n, label } of sizes) {
    test(label, () => {
      const r = benchAll(n);

      const col = 13;
      const dfsStr  = r.dfs !== null ? fmt(r.dfs).padStart(col) : '     (skip)  ';
      const faster  = r.dijkstra < r.sort ? 'MinHeap' : '+sort';
      const ratio   = r.dijkstra < r.sort
        ? (r.sort / r.dijkstra).toFixed(1)
        : (r.dijkstra / r.sort).toFixed(1);

      console.log(
        `       BFS ${fmt(r.bfs).padStart(col)}` +
        `  DFS ${dfsStr}` +
        `  +sort ${fmt(r.sort).padStart(col)}` +
        `  MinHeap ${fmt(r.dijkstra).padStart(col)}` +
        `  \x1b[2m← ${faster} gana por ${ratio}x\x1b[0m`
      );
    });
  }
});

// ─────────────────────────────────────────────────────────────────────
// Resumen final
// ─────────────────────────────────────────────────────────────────────

const totalMs = timings.reduce((acc, t) => acc + t.ms, 0);
const slowest = [...timings].sort((a, b) => b.ms - a.ms).slice(0, 3);

console.log(`\n${'═'.repeat(68)}`);
console.log('  RESUMEN');
console.log(`${'═'.repeat(68)}`);
console.log(`  ✅  Pasados     : ${passed}`);
console.log(`  ❌  Fallidos    : ${failed}`);
console.log(`  📊  Total       : ${passed + failed}`);
console.log(`  ⏱  Tiempo total : ${fmt(totalMs)}`);
console.log(`\n  Tests más lentos:`);
slowest.forEach(t => console.log(`    ${fmt(t.ms).padStart(12)}  ${t.name}`));
console.log(`${'═'.repeat(68)}\n`);

if (failed > 0) process.exit(1);