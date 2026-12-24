import copy from '@/lib/final-editorial.json';
import type { Language } from '@/lib/project-translations';

export function Passage({ id, language }: { id: keyof typeof copy; language: Language }) {
  return <div className="passage" data-section={id}>
    {copy[id][language].map(text => <p key={text}>{text}</p>)}
  </div>;
}

export function ProjectIntro({ title, language, section, facts, status }: {
  title: string; language: Language; section: '4.1'|'6.1'; facts: string[][]; status: string;
}) {
  return <header className="project-brief">
    <h1>{title}</h1>
    <Passage id={section} language={language}/>
    <dl>{facts.map(([label,...values])=><div key={label}><dt>{label}</dt>
      <dd>{values.map(value=><span key={value}>{value}</span>)}</dd></div>)}</dl>
    <p>{language==='zh'?'于所思完成的设计。':'Designed at SUOSI.'} · {status}</p>
  </header>;
}
