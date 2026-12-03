type ReferenceCrop = readonly [left: number, top: number, width: number, height: number];

const crops: Record<string, readonly ReferenceCrop[]> = {
  '/projects/visoo/visoo-category-references.webp': [
    [5, 4, 129, 129], [144, 5, 138, 136],
    [7, 143, 127, 141], [145, 149, 137, 146],
  ].map(([x, y, w, h]) => [x / 287, y / 300, w / 287, h / 300] as const),
  '/projects/visoo/visoo-form-references.webp': [
    [3, 2, 108, 207], [118, 2, 165, 207], [3, 217, 80, 79],
    [90, 218, 44, 78], [140, 217, 144, 79],
  ].map(([x, y, w, h]) => [x / 288, y / 300, w / 288, h / 300] as const),
};

export const visooReferenceCrops = (src: string) => crops[src];
export type { ReferenceCrop };
