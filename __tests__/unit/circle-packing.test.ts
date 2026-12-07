import { CirclePackingLayout, type GraphNode } from '@/src';

describe('layout circle-packing', () => {
  it('packs a hierarchy and scales leaf circle area by weight', async () => {
    const layout = new CirclePackingLayout({
      width: 400,
      height: 300,
      center: [30, 40],
      padding: 4,
      nodeValue: 'node.value',
    });
    await layout.execute({
      nodes: [
        { id: 0 },
        { id: 'group', parentId: 0 },
        { id: 'light', parentId: 'group', value: 1 },
        { id: 'heavy', parentId: 'group', value: 4 },
        { id: 'outer', parentId: 0, value: 1 },
      ],
      edges: [{ source: 'heavy', target: 'outer' }],
    });

    const nodes = new Map<GraphNode['id'], GraphNode>();
    layout.forEachNode((node) => nodes.set(node.id, node));
    const root = nodes.get(0)!;
    const group = nodes.get('group')!;
    const light = nodes.get('light')!;
    const heavy = nodes.get('heavy')!;

    expect(root.x).toBeCloseTo(30);
    expect(root.y).toBeCloseTo(40);
    expect(root.size).toBeCloseTo(300);
    expect(Number(heavy.size) / Number(light.size)).toBeCloseTo(2);
    expect(Math.hypot(light.x - heavy.x, light.y - heavy.y)).toBeGreaterThan(
      (Number(light.size) + Number(heavy.size)) / 2,
    );
    for (const node of [light, heavy]) {
      expect(
        Math.hypot(node.x - group.x, node.y - group.y) + Number(node.size) / 2,
      ).toBeLessThan(Number(group.size) / 2);
    }
  });

  it('packs multiple roots with equal sizes when no weight is positive', async () => {
    const layout = new CirclePackingLayout({
      width: 200,
      height: 200,
      nodeValue: 0,
    });
    await layout.execute({ nodes: [{ id: 'a' }, { id: 'b' }] });

    const nodes: GraphNode[] = [];
    layout.forEachNode((node) => nodes.push(node));
    expect(nodes.map((node) => node.id)).toEqual(['a', 'b']);
    expect(nodes.map((node) => node.size)).toEqual([100, 100]);
    expect(
      Math.hypot(nodes[0].x - nodes[1].x, nodes[0].y - nodes[1].y),
    ).toBeCloseTo(100);
  });

  it.each([
    { reason: 'missing parent', nodes: [{ id: 'a', parentId: 'missing' }] },
    {
      reason: 'cycle',
      nodes: [
        { id: 'a', parentId: 'b' },
        { id: 'b', parentId: 'a' },
      ],
    },
  ])('rejects a $reason', async ({ nodes }) => {
    const layout = new CirclePackingLayout();
    await expect(layout.execute({ nodes })).rejects.toThrow('parentId');
  });
});
