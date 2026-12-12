import { AntVDagreLayout } from '@/src';
import { calculatePositions } from '../utils';

const data = {
  nodes: [
    {
      id: '1',
      data: {
        name: 'alps_file1',
      },
    },
    {
      id: '2',
      data: {
        name: 'alps_file2',
      },
    },
    {
      id: '3',
      data: {
        name: 'alps_file3',
      },
    },
    {
      id: '4',
      data: {
        name: 'sql_file1',
      },
    },
    {
      id: '5',
      data: {
        name: 'sql_file2',
      },
    },
    {
      id: '6',
      data: {
        name: 'feature_etl_1',
      },
    },
    {
      id: '7',
      data: {
        name: 'feature_etl_1',
      },
    },
    {
      id: '8',
      data: {
        name: 'feature_extractor',
      },
    },
  ],
  edges: [
    {
      id: 'e1',
      data: {},
      source: '1',
      target: '2',
    },
    {
      id: 'e2',
      data: {},
      source: '1',
      target: '3',
    },
    {
      id: 'e3',
      data: {},
      source: '2',
      target: '4',
    },
    {
      id: 'e4',
      data: {},
      source: '3',
      target: '4',
    },
    {
      id: 'e5',
      data: {},
      source: '4',
      target: '5',
    },
    {
      id: 'e6',
      data: {},
      source: '5',
      target: '6',
    },
    {
      id: '7',
      data: {},
      source: '6',
      target: '7',
    },
    {
      id: 'e8',
      data: {},
      source: '6',
      target: '8',
    },
  ],
};

describe('DagreLayout', () => {
  it('should layout correctly with UR alignment.', async () => {
    //             +---+
    //             |-| |
    //            -/-|-+
    //          -/   |
    //       --/     |
    // +----/      +-|-+
    // | --|       | | |
    // +---\-      +-|-+
    //       \-      |
    //         \--   |
    //            \--|-+
    //             |\- |
    //             +-|-+
    //               |
    //               |
    //             +-|-+
    //             | | |
    //             +-|-+
    //               |
    //               |
    //             +-|-+
    //             |-- |
    //            -/-|-+
    //          -/   |
    //       --/     |
    // +----/      +-|-+
    // | -/|       | + |
    // +---+       +---+
    const dagre = new AntVDagreLayout({
      nodeSize: 10,
      ranksep: 70,
      controlPoints: true,
      begin: [0, 0],
      align: 'UR',
    });

    await dagre.execute(data);
    const positions = calculatePositions(dagre);

    expect(positions.nodes[0].x).toBe(160);
    expect(positions.nodes[0].y).toBe(0);

    expect(positions.nodes[1].x).toBe(0);
    expect(positions.nodes[1].y).toBe(150);

    expect(positions.nodes[2].x).toBe(160);
    expect(positions.nodes[2].y).toBe(150);

    expect(positions.nodes[3].x).toBe(160);
    expect(positions.nodes[3].y).toBe(300);

    expect(positions.nodes[4].x).toBe(160);
    expect(positions.nodes[4].y).toBe(450);

    expect(positions.nodes[5].x).toBe(160);
    expect(positions.nodes[5].y).toBe(600);

    expect(positions.nodes[6].x).toBe(0);
    expect(positions.nodes[6].y).toBe(750);

    expect(positions.nodes[7].x).toBe(160);
    expect(positions.nodes[7].y).toBe(750);
  });

  it('should layout correctly with UR alignment & ranksepFunc.', async () => {
    //             +---+
    //             |-| |
    //            -/-|-+
    //          -/   |
    //       --/     |
    // +----/      +-|-+
    // | --|       | | |
    // +---\-      +-|-+
    //       \-      |
    //         \--   |
    //            \--|-+
    //             |\- |
    //             +-|-+
    //               |
    //               |
    //             +-|-+
    //             | | |
    //             +-|-+
    //               |
    //               |
    //             +-|-+
    //             |-- |
    //            -/-|-+
    //          -/   |
    //       --/     |
    // +----/      +-|-+
    // | -/|       | + |
    // +---+       +---+
    const dagre = new AntVDagreLayout({
      nodeSize: 10,
      ranksepFunc: () => 70,
      controlPoints: true,
      begin: [0, 0],
      align: 'UR',
    });

    await dagre.execute(data);
    const positions = calculatePositions(dagre);
    expect(positions.nodes[0].x).toBe(160);
    expect(positions.nodes[0].y).toBe(0);

    expect(positions.nodes[1].x).toBe(0);
    expect(positions.nodes[1].y).toBe(150);

    expect(positions.nodes[2].x).toBe(160);
    expect(positions.nodes[2].y).toBe(150);

    expect(positions.nodes[3].x).toBe(160);
    expect(positions.nodes[3].y).toBe(300);

    expect(positions.nodes[4].x).toBe(160);
    expect(positions.nodes[4].y).toBe(450);

    expect(positions.nodes[5].x).toBe(160);
    expect(positions.nodes[5].y).toBe(600);

    expect(positions.nodes[6].x).toBe(0);
    expect(positions.nodes[6].y).toBe(750);

    expect(positions.nodes[7].x).toBe(160);
    expect(positions.nodes[7].y).toBe(750);
  });

  it('keeps nodes outside a combo out of the combo bounds with sortByCombo', async () => {
    const dagre = new AntVDagreLayout({ nodeSize: 20, sortByCombo: true });
    await dagre.execute({
      nodes: [
        { id: 's' },
        { id: 'a', parentId: 'G' },
        { id: 'b', parentId: 'G' },
        { id: 'c', parentId: 'G' },
        { id: 'G' },
      ],
      edges: [
        { id: 'e1', source: 's', target: 'b' },
        { id: 'e2', source: 'a', target: 'c' },
      ],
    });
    const { nodes } = calculatePositions(dagre);
    const s = nodes.find((node) => node.id === 's')!;
    const combo = nodes.find((node) => node.id === 'G')!;
    const [width, height] = combo.size as number[];

    const overlaps =
      Math.abs(s.x - combo.x) < width / 2 + 10 &&
      Math.abs(s.y - combo.y) < height / 2 + 10;
    expect(overlaps).toBe(false);
  });
});
