import type { CSSProperties } from 'react';
import type { Item, Locale } from '@/lib/home-layout';

export const stackNumber = (value: number) => String(value).padStart(2, '0');
export const stackTitle = (card: Item, locale: Locale) => card.copy?.[locale] || card.name;

const brandNames: Record<string, string> = {
  'eufy-c15': 'eufy',
  'navos-fx20': 'NAVOS',
  moca: 'DAISCH',
  origo: 'iGame',
  'mova-fresh-20': 'MOVA',
};

const nameSlots = [-3, -2, -1, 0, 1, 2, 3] as const;

export function HomeStackName({ cards, current, namePosition, locale }: {
  cards: Item[]; current: number; namePosition: number; locale: Locale;
}) {
  const slots = cards.length > 1 ? nameSlots : [0];
  return <div className="home-v5-name-rail" aria-hidden="true">
    {slots.map(slot => {
      const index = ((current + slot) % cards.length + cards.length) % cards.length;
      const card = cards[index];
      const title = brandNames[card.projectId ?? ''] ?? stackTitle(card, locale);
      // A name keeps its DOM identity as it passes between positions, including at the wrap.
      return <span key={`${namePosition + slot}:${card.id}`} className="home-v5-name"
        data-name-slot={slot} style={{ '--home-name-slot': slot } as CSSProperties}>{title}</span>;
    })}
  </div>;
}
