import type { ReactNode } from 'react';
import type { Language } from '@/lib/project-translations';
import copy from '@/lib/final-editorial.json';

type Fact = readonly string[];
type Props = {
  language: Language; title: ReactNode; hero: ReactNode;
  facts: readonly Fact[]; status?:string; lead?:string;
  paragraphs?:readonly string[]; section?: keyof typeof copy;
};

export function Opening({title,hero,language,lead,paragraphs,section,facts,status}:Props) {
  const [client,year,team,scope]=facts;
  const zh=language==='zh';
  const lines=paragraphs ?? (section ? copy[section][language] : []);
  const fact=(data:Fact|undefined)=> data?.length ? <div className={data===team?'opening-team':data===year?'opening-year':data===scope?'opening-scope':undefined} key={data[0]}>
    <dt>{data[0]}</dt><dd>{data.slice(1).map(value=><span key={value}>{value}</span>)}</dd>
  </div> : null;
  return <header className="case-opening" data-opening={section} lang={zh?'zh-CN':'en'}>
    <div className="opening-title"><h1>{title}</h1>{lead&&<h2>{lead}</h2>}</div>
    <dl className="opening-facts">{fact(client)}{fact(team)}{fact(year)}{fact(scope)}</dl>
    <div className="opening-hero">{hero}</div>
    <div className="opening-notes"><p>{zh?'于所思完成的设计。':'Designed at SUOSI.'}</p>{status&&<p>{status}</p>}</div>
    <div className="opening-copy" data-section={section}>{lines.map(line=><p key={line}>{line}</p>)}</div>
  </header>;
}
