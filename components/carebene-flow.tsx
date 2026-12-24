import { Opening } from './case-opening';
import { desktopArtboards } from '@/lib/pixso-case-artboards';
import type { Language } from '@/lib/project-translations';
import { withBasePath } from '@/lib/base-path';
import { CaseVideo } from './case-video';
import { Passage } from './passage';

export function CarebeneFlow({language}:{language:Language}){
  const zh=language==='zh';
  const layers=desktopArtboards.carebene.layers;
  const text=(id:string)=>{
    const layer=layers.find(l=>l.id===id);
    return layer?.kind==='text'?layer[language].filter(Boolean):[];
  };
  function group(...ids:string[]){
    const list=ids.map(id=>layers.find(l=>l.id===id)!);
    const hero=ids[0]==='88:493';
    const top=hero?0:Math.min(...list.map(l=>l.rect[1]));
    const height=hero?676:Math.max(...list.map(l=>l.rect[1]+l.rect[3]))-top;
    return <div className="plate-group" style={{aspectRatio:'1440/'+height}}>
      {list.map(l=>{
        const [x,y,w,h]=l.rect;
        const style={left:x/14.4+'%',top:(y-top)/height*100+'%',width:w/14.4+'%',height:h/height*100+'%'};
        if(l.kind!=='image')return <div key={l.id} className="pixso-case-gradient" style={style}/>;
        const src=withBasePath(l.src);
        return <div key={l.id} data-pixso={l.id} style={style}>{l.id==='88:489'?
          <CaseVideo src={withBasePath('/projects/pixso-editorial/rollator-film.mp4')} poster={src} zh={zh}
            label={zh?'折叠演示':'Folding demonstration'} suspended={false} autoPlay loop/>:
          <img data-route-hero={hero?'':undefined} src={src} loading={hero?'eager':'lazy'} alt={l.label[zh?0:1]}/>}</div>
      })}
    </div>
  }
  return <main id="main" tabIndex={-1} className="visoo-page flow-story rollator" lang={zh?'zh-CN':'en'}>
    <Opening hero={group('88:493')} title="Carebene" section="6.1" language={language} status={zh?'尚未量产':'Not in production yet'}
      facts={[text('85:122'),text('85:123'),[...text('85:124'),...text('85:126')],[...text('85:125'),...text('85:127')]]}/>
    {group('85:177','85:178')}
    <section className="flow-side prototype">{group('85:169','85:170')}<Passage id="6.2" language={language}/></section>
    <section className="flow-side prototype">{group('88:477','88:478','88:479','88:481','88:482','92:1')}<Passage id="6.3" language={language}/></section>
    <section className="flow-side profile">{group('88:489')}<Passage id="6.4" language={language}/></section>
    {group('89:1','88:497','88:499')}
    {group('104:82')}
    <section className="flow-side trials">{group('88:484','88:486','88:494','88:496','88:487')}<Passage id="6.5" language={language}/></section>
    <h2>{text('104:5')}</h2>
    {group('85:167','85:168','85:173')}
    <Passage id="6.6" language={language}/>
    {group('85:174')}
  </main>
}
