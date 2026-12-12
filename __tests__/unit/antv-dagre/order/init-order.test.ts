import { DagreGraph as Graph } from '@/src/algorithm/antv-dagre/graph';
import { initOrder } from '@/src/algorithm/antv-dagre/order/init-order';

describe('order/initOrder', function () {
  let g: Graph;

  beforeEach(function () {
    g = new Graph({
      tree: [],
    });
  });

  const addNodes = (ranks: Record<string, number>) => {
    Object.entries(ranks).forEach(([id, rank]) => {
      g.addNode({ id, data: { rank } });
    });
  };

  const addEdge = (source: string, target: string) => {
    g.addEdge({ id: `${source}->${target}`, source, target, data: {} });
  };

  it('assigns non-overlapping orders for each rank in a tree', function () {
    addNodes({ a: 0, b: 1, c: 2, d: 2, e: 1 });
    addEdge('a', 'b');
    addEdge('b', 'c');
    addEdge('b', 'd');
    addEdge('a', 'e');

    let layering = initOrder(g);
    expect(layering[0]).toEqual(['a']);
    expect(layering[1]).toEqual(['b', 'e']);
    expect(layering[2]).toEqual(['c', 'd']);
  });

  it('assigns non-overlapping orders for each rank in a DAG', function () {
    addNodes({ a: 0, b: 1, c: 1, d: 2 });
    addEdge('a', 'b');
    addEdge('b', 'd');
    addEdge('a', 'c');
    addEdge('c', 'd');

    let layering = initOrder(g);
    expect(layering[0]).toEqual(['a']);
    expect(layering[1]).toEqual(['b', 'c']);
    expect(layering[2]).toEqual(['d']);
  });

  it('visits the successors of a node before the next node in the rank', function () {
    // The DFS follows edges, so `e` is placed next to its predecessor `a`
    // instead of after `b` and `c` in insertion order.
    addNodes({ a: 0, b: 1, c: 1, d: 0, e: 1 });
    addEdge('a', 'e');
    addEdge('d', 'b');
    addEdge('d', 'c');

    let layering = initOrder(g);
    expect(layering[0]).toEqual(['a', 'd']);
    expect(layering[1]).toEqual(['e', 'b', 'c']);
  });

  it('does not let subgraph nodes affect the order of the other nodes', function () {
    // Subgraph nodes have no rank; including them in the rank sort makes the
    // comparator return NaN and leaves `p` (rank 1) before `q` (rank 0).
    addNodes({ p: 1 });
    g.addNode({ id: 'sg1', data: {} });
    addNodes({ q: 0, r: 1, s: 0 });
    g.setParent('s', 'sg1');
    addEdge('q', 'r');

    let layering = initOrder(g);
    expect(layering[0]).toEqual(['q', 's']);
    expect(layering[1]).toEqual(['r', 'p']);
  });

  it('does not assign an order to subgraph nodes', function () {
    g.addTree({
      id: 'sg1',
      data: {},
      children: [
        {
          id: 'a',
          data: {
            rank: 0,
          },
        },
      ],
    });

    let layering = initOrder(g);
    expect(layering).toEqual([['a']]);
  });
});
