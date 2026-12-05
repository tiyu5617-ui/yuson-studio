import type { ReactNode } from 'react';

export type RecognitionMark = Readonly<{ src: string; width: number; height: number }>;

export const behanceMarks = [
  { src: '/media/behance-mark.svg', width: 28, height: 28 },
  { src: '/media/behance-product-design.svg', width: 19, height: 30 },
] as const;

export function RecognitionBadge({ marks, count, label, description, details }: {
  marks: readonly RecognitionMark[];
  count?: number;
  label: string;
  description?: string;
  details?: ReactNode;
}) {
  return <div className="reference-header-recognition" role={details ? undefined : 'img'} aria-label={description}>
    <div className="reference-recognition-marks">
      {marks.map(({ src, width, height }) => <img key={src} src={src} width={width} height={height} alt=""/>)}
    </div>
    {count !== undefined && <span className="reference-recognition-count">{count}</span>}
    <span className="reference-recognition-label">{label}</span>
    {details}
  </div>;
}
