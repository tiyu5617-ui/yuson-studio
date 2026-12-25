import type { ReactNode } from 'react';
import type { Language } from '@/lib/project-translations';
import copy from '@/lib/final-editorial.json';

type Fact = readonly string[];
// Desktop review copy only. The existing leads remain the source on phones.
const desktopTrials = {
  c15: ['让割草机的机身更低，同时保留摄像头的视野', 'A lower profile for the mower, with a clear view for the camera'],
  moca: ['让传感器贴合身体，让穿戴者活动自如', 'Keeping sensors in place while the wearer moves freely'],
  hyperpet: ['猫砂盆的入口向前倾，方便猫进出，也方便人查看', 'A forward-tilted opening makes it easier for cats to get in and out and for owners to see inside'],
  carebene: ['让折叠助行车融入日常出行', 'A folding rollator for everyday trips'],
} as const;
// Preserve the original strings and let the browser wrap at Chinese phrase boundaries.
function headline(text:string) {
  if (!/[一-龥]/.test(text)) return text;
  return (text.match(/[^，]+，?/g) ?? [text]).flatMap(part => part.split(/(?=共用的笔记本|日常饮水|形态与续航限制|融入日常出行)/u))
    .map((part,index)=><span className="phrase" key={index}>{part}</span>);
}

type Props = {
  trial?: keyof typeof desktopTrials;
  language: Language; title: ReactNode; hero: ReactNode;
  facts: readonly Fact[]; status?:string; lead?:string;
  paragraphs?:readonly string[]; section?: keyof typeof copy;
};

export function Opening({trial,title,hero,language,lead,paragraphs,section,facts,status}:Props) {
  const [client,year,team,scope]=facts;
  const zh=language==='zh';
  const lines=paragraphs ?? (section ? copy[section][language] : []);
  const fact=(data:Fact|undefined)=> data?.length ? <div className={data===team?'opening-team':data===year?'opening-year':data===scope?'opening-scope':undefined} key={data[0]}>
    <dt>{data[0]}</dt><dd>{data.slice(1).map(value=><span key={value}>{value}</span>)}</dd>
  </div> : null;
  return <header className="case-opening" data-opening={section} data-trial={trial} lang={zh?'zh-CN':'en'}>
    <div className="opening-title"><h1>{title}</h1>
      {trial && <h2 className="opening-desktop-lead">{headline(desktopTrials[trial][zh?0:1])}</h2>}
      {lead&&<h2 className={trial?"opening-phone-lead":undefined}>{headline(lead)}</h2>}</div>
    <dl className="opening-facts">{fact(client)}{fact(team)}{fact(year)}{fact(scope)}</dl>
    <div className="opening-hero">{hero}</div>
    <div className="opening-notes"><p>{zh?'于所思完成的设计。':'Designed at SUOSI.'}</p>{status&&<p>{status}</p>}</div>
    <div className="opening-copy" data-section={section}>{lines.map(line=><p key={line}>{line}</p>)}</div>
  </header>;
}
