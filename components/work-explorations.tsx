'use client';

import { useState } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Language } from '@/lib/project-translations';
import { blankNotes, type ArchiveItem } from '@/lib/visual-archive';
import { workStatementStyles } from '@/lib/work-gallery-layout';
import images from '@/lib/work-explorations.json';
import { ArchiveMasonry } from './archive-masonry';
import { ArchiveFocus } from './archive-timeline';

const items: ArchiveItem[] = images.map(({ key, width, height, crop }) => ({
  ...blankNotes,
  key, width, height, crop, category: 'collection',
  src: withBasePath(`/projects/design-explorations/${key}.webp`),
  preview: withBasePath(`/projects/design-explorations/${key}-preview.webp`),
}));

export function WorkExplorations({ language }: { language: Language }) {
  const [selected, setSelected] = useState<number | null>(null);
  const zh = language === 'zh';
  const { size, weight, leading, tracking } = workStatementStyles[language];
  const label = (index: number) => images[index].label[language];
  if (!items.length) return null;

  return <section className="work-explorations" aria-labelledby="work-explorations-title">
    <h2 id="work-explorations-title" style={{ fontSize: size, fontWeight: weight, lineHeight: leading, letterSpacing: tracking }}>
      {zh ? '更多设计探索' : 'More Design Explorations'}
    </h2>
    <ArchiveMasonry items={items} onOpen={setSelected} defer
      label={index => `${zh ? '放大查看' : 'Enlarge'} ${label(index)}`}/>
    {selected !== null && <ArchiveFocus item={items[selected]} index={selected} total={items.length} zh={zh}
      imageLabel={label(selected)} showOriginal
      select={index => setSelected(Math.min(items.length - 1, Math.max(0, index)))} close={() => setSelected(null)}/>}
  </section>;
}
