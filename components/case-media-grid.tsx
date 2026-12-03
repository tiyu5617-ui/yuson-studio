import { Maximize2 } from 'lucide-react';
import type { GalleryGroup } from '@/lib/project-layouts';
import { caseMediaLayout } from '@/lib/case-media-layout';

export function CaseMediaGrid({project,chapter,group,language,onExpand,preserveComposition=false}:{
  project:{id:string;title:string};chapter:string;group:GalleryGroup;language:'zh'|'en';
  preserveComposition?:boolean;
  onExpand:(button:HTMLButtonElement,src:string,alt:string,monochrome?:boolean)=>void;
}) {
  const layout=caseMediaLayout(project.id,chapter,group),zh=language==='zh';
  return <>
    <div className="case-media-grid" data-count={group.images.length} data-stack={layout.stack||undefined} data-canvas={group.white?'white':undefined} style={layout.style}>
      {layout.frames.map((frame,i)=>{
        const alt=`${project.title} / ${group.label[zh?1:0]}${group.images.length>1?` ${i+1}`:''}`;
        return <figure className="case-media-tile" key={frame.src}>
          <button className="case-media-frame" type="button" data-fit={preserveComposition?'contain':frame.fit} aria-label={`${zh?'放大查看':'View full image'}: ${alt}`} onClick={event=>onExpand(event.currentTarget,group.images[i],alt,group.monochrome)}>
            <img src={frame.src} width={frame.size?.[0]} height={frame.size?.[1]} data-original={group.images[i]} alt={alt} loading="lazy" decoding="async" style={{objectFit:preserveComposition?'contain':frame.fit,objectPosition:frame.position}}/>
          </button>
        </figure>;
      })}
    </div>
    <div className="gallery-caption"><span>{group.label[zh?1:0]}</span><Maximize2 className="gallery-zoom-icon" aria-hidden="true"/></div>
  </>;
}
