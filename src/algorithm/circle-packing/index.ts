import { hierarchy, pack } from '@antv/vendor/d3-hierarchy';
import type { GraphNode, ID } from '../../types';
import { normalizeViewport } from '../../util';
import { formatNumberFn } from '../../util/format';
import { BaseLayout } from '../base-layout';
import type { CirclePackingLayoutOptions } from './types';

export type { CirclePackingLayoutOptions };

/**
 * <zh/> 圆形打包布局：按 parentId 嵌套圆，输出圆心及直径 size。
 *
 * <en/> The Circle Packing layout nests circles by parentId and outputs their centers and diameters.
 */
export class CirclePackingLayout extends BaseLayout<CirclePackingLayoutOptions> {
  id = 'circle-packing';

  protected getDefaultOptions(): CirclePackingLayoutOptions {
    return { padding: 0, nodeValue: 1 };
  }

  protected async layout(): Promise<void> {
    const nodes = this.model.nodes();
    if (!nodes.length) return;

    const children = new Map<ID | null, GraphNode[]>();
    for (const node of nodes) {
      const parentId = node.parentId ?? null;
      const siblings = children.get(parentId);
      if (siblings) siblings.push(node);
      else children.set(parentId, [node]);
    }

    const roots = children.get(null) ?? [];
    const root = hierarchy<GraphNode | null>(
      roots.length === 1 ? roots[0] : null,
      (node) => children.get(node?.id ?? null),
    );
    if (root.descendants().length !== nodes.length + (root.data ? 0 : 1)) {
      throw new Error('Invalid or cyclic parentId in CirclePackingLayout.');
    }

    const nodeValue = formatNumberFn(this.options.nodeValue, 1);
    root.sum((node) => {
      if (!node || children.has(node.id)) return 0;
      const value = nodeValue(node._original);
      return Number.isFinite(value) && value > 0 ? value : 0;
    });
    if (!root.value) root.count();
    root.sort((a, b) => b.value! - a.value!);

    const { width, height, center } = normalizeViewport(this.options);
    const packed = pack<GraphNode | null>()
      .size([width > 0 ? width : 1, height > 0 ? height : 1])
      .padding(this.options.padding ?? 0)(root);
    const offsetX = center[0] - packed.x;
    const offsetY = center[1] - packed.y;

    packed.each(({ data, x, y, r }) => {
      if (!data) return;
      data.x = x + offsetX;
      data.y = y + offsetY;
      data.size = r * 2;
    });
  }
}
