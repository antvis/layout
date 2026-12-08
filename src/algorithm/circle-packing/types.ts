import type { Expr, NodeData } from '../../types';
import type { BaseLayoutOptions } from '../types';

export interface CirclePackingLayoutOptions extends BaseLayoutOptions {
  /**
   * <zh/> 同级圆之间以及父圆与子圆之间的近似间距，默认为 0。
   *
   * <en/> Approximate spacing between siblings and between parent and child circles. Defaults to 0.
   */
  padding?: number;
  /**
   * <zh/> 叶节点权重，默认每个叶节点为 1。没有正权重时按叶节点数量布局。
   *
   * <en/> Leaf weight, defaulting to 1 per leaf. Falls back to leaf counts when no weight is positive.
   */
  nodeValue?: number | Expr | ((node: NodeData) => number);
}
