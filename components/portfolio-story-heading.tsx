import type { ReactNode } from 'react';

export function PortfolioStoryHeading({ label, labelLanguage = 'en', title, id, children }: {
  label: string;
  labelLanguage?: 'en' | 'zh';
  title: string;
  id: string;
  children?: ReactNode;
}) {
  return <header className="portfolio-story-text">
    <p lang={labelLanguage} className="portfolio-story-label">{label}</p>
    <div className="portfolio-story-text-body">
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  </header>;
}
