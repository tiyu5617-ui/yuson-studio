import type { Point, Rect, Size, View } from './work-canvas-geometry';

export type CaseNodeDimensions = { id: string; width: number; height: number };
export type CaseCanvasNode = CaseNodeDimensions & {
  title: string;
  kind: 'overview' | 'text' | 'image' | 'exploration' | 'system' | 'video' | 'detail' | 'final' | 'information';
  image?: { src: string; alt: string; ratio: number };
  video?: { src: string; poster: string; ratio: number };
  meta?: string;
  copy?: readonly string[];
  copyLanguage?: string;
  facts?: readonly { label: string; value: string }[];
  links?: readonly { label: string; url: string }[];
};
export type CaseCanvasSection<Node extends CaseNodeDimensions> = {
  id: string;
  title: string;
  anchor: Node;
  above?: readonly Node[];
  below?: readonly Node[];
  offsetY?: number;
};

type PositionedNode<Node> = Node & Rect & { sectionId: string };
export type CaseCanvasEdge = { source: string; target: string; path: string; from: Point; to: Point; branch: boolean };

export function layoutCaseCanvas<Node extends CaseNodeDimensions>(
  sections: readonly CaseCanvasSection<Node>[], measured: ReadonlyMap<string, number> = new Map(),
) {
  const nodes: PositionedNode<Node>[] = [];
  const edges: CaseCanvasEdge[] = [];
  const anchors = new Map<string, PositionedNode<Node>>();
  const branchGap = 64;
  let x = 0;
  let previous: PositionedNode<Node> | undefined;
  let previousRight = 0;

  for (const section of sections) {
    const above = section.above ?? [];
    const below = section.below ?? [];
    const columnRight = x + Math.max(...[section.anchor, ...above, ...below].map(node => node.width));
    const heightOf = (node: Node) => measured.get(node.id) ?? node.height;
    const place = (node: Node, y: number, inset = 0): PositionedNode<Node> => {
      const placed = { ...node, x: x + inset, y, height: heightOf(node), sectionId: section.id };
      nodes.push(placed);
      return placed;
    };
    const anchor = place(section.anchor, section.offsetY ?? 0);
    anchors.set(section.id, anchor);
    if (previous) {
      const from = { x: previous.x + previous.width, y: previous.y + previous.height / 2 };
      const to = { x: anchor.x, y: anchor.y + anchor.height / 2 };
      const turn = previousRight + 68;
      const middle = (turn + to.x) / 2;
      edges.push({
        source: previous.id, target: anchor.id, from, to, branch: false,
        path: `M ${from.x} ${from.y} C ${from.x + 20} ${from.y} ${turn - 20} ${from.y} ${turn} ${from.y} C ${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`,
      });
    }

    for (const [branch, direction] of [[above, -1], [below, 1]] as const) {
      let cursor = direction === -1 ? anchor.y : anchor.y + anchor.height;
      branch.forEach((node, index) => {
        const y = direction === -1 ? cursor - branchGap - heightOf(node) : cursor + branchGap;
        const child = place(node, y, Math.min(columnRight - x - node.width, index % 2 * 38 + 28));
        cursor = direction === -1 ? child.y : child.y + child.height;
        const from = { x: anchor.x + anchor.width, y: anchor.y + anchor.height * (direction === -1 ? .26 : .74) };
        const to = { x: child.x + child.width, y: child.y + child.height / 2 };
        const rail = columnRight + 26 + 11 * index;
        const bend = 15;
        edges.push({
          source: anchor.id, target: child.id, from, to, branch: true,
          path: `M ${from.x} ${from.y} C ${rail - bend * 2} ${from.y} ${rail} ${from.y} ${rail} ${from.y + direction * bend} V ${to.y - direction * bend} Q ${rail} ${to.y} ${rail - bend} ${to.y} H ${to.x}`,
        });
      });
    }
    previous = anchor;
    previousRight = columnRight;
    x = columnRight + 166;
  }

  const y = Math.min(...nodes.map(node => node.y));
  const bounds = nodes.length ? {
    x: 0, y, width: previousRight + 70, height: Math.max(...nodes.map(node => node.y + node.height)) - y,
  } : { x: 0, y: 0, width: 1, height: 1 };
  return { nodes, edges, anchors, bounds };
}

export function initialCaseCamera(size: Size, cover: Rect): View {
  const compact = size.width <= 760;
  const inset = compact ? 16 : Math.max(28, Math.min(66, size.width * .043));
  const zoom = compact ? Math.min(.88, (size.width - inset * 2) / cover.width) :
    Math.min(.98, Math.max(.8, size.width / 1490));
  const top = compact ? 202 : Math.max(186, Math.min(224, size.height * .235));
  return { x: inset - cover.x * zoom, y: top - cover.y * zoom, zoom };
}
