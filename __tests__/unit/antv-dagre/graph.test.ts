import { DagreGraph as Graph } from '@/src/algorithm/antv-dagre/graph';

describe('DagreGraph', function () {
  let g: Graph;

  beforeEach(function () {
    g = new Graph({ tree: [] });
    g.addNodes([
      { id: 'a', data: {} },
      { id: 'b', data: {} },
      { id: 'c', data: {} },
    ]);
    g.addEdges([
      { id: 'e1', source: 'a', target: 'b', data: {} },
      { id: 'e2', source: 'a', target: 'b', data: {} },
      { id: 'e3', source: 'a', target: 'c', data: {} },
    ]);
  });

  it('returns each successor once when there are parallel edges', function () {
    expect(g.getSuccessors('a').map((n) => n.id)).toEqual(['b', 'c']);
  });

  it('returns each predecessor once when there are parallel edges', function () {
    expect(g.getPredecessors('b').map((n) => n.id)).toEqual(['a']);
  });
});
