import type { ReactNode } from 'react';
import { withBasePath } from '@/lib/base-path';
import {
  cmfSamples, conceptSteps, detailStudies, deviceReferences, moduleLabels, recordingModulesCutout,
  sceneReferences, sketchStudies, useSequence, visooStudyRoot,
} from '@/lib/case-narrative/visoo-visual-study';
import type { CaseCopy } from '@/lib/case-narrative/types';
import type { Language } from '@/lib/project-translations';
import './visoo-visual-study.css';

type Visual = { file: string; size: readonly [number, number]; label: CaseCopy; note: CaseCopy };

export const studyImage = (file: string) => visooStudyRoot + file;

function StudyImage({ file, size, caption, className }: { file: string; size: readonly [number, number]; caption: string; className?: string }) {
  return <img className={className} src={withBasePath(studyImage(file))} alt={caption}
    width={size[0]} height={size[1]} loading="lazy" decoding="async" draggable={false}/>;
}

function StudyFigure({ item, language, mark }: { item: Visual; language: Language; mark?: 'joint' | 'window' }) {
  return <figure className="visoo-plate">
    <div className="visoo-plate-picture">
      <StudyImage file={item.file} size={item.size} caption={item.label[language]}/>
      {mark && <svg className="visoo-plate-mark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={mark === 'joint' ? 'M24 17H39L66 57' : 'M90 18H82L74 64'} vectorEffect="non-scaling-stroke"/>
        <ellipse cx={mark === 'joint' ? 66 : 74} cy={mark === 'joint' ? 57 : 64} rx="1.2" ry="1.8" vectorEffect="non-scaling-stroke"/>
      </svg>}
    </div>
    <figcaption><span>{item.label[language]}</span>{item.note[language]}</figcaption>
  </figure>;
}

export function VisualPhase({ id, title, description, provenance, children }: {
  id: string; title: string; description?: string; provenance?: string; children: ReactNode;
}) {
  return <section id={id} data-case-reading-stop className="case-phase visoo-visual-phase" aria-labelledby={id + '-title'}>
    <header className="visoo-plate-header">
      <h2 id={id + '-title'}>{title}</h2>
      {description && <p>{description}</p>}
      {provenance && <p className="visoo-plate-provenance">{provenance}</p>}
    </header>
    {children}
  </section>;
}

export function SourceContact({ label, children }: { label: string; children: ReactNode }) {
  return <details className="visoo-visual-source">
    <summary>{label}</summary>
    <div className="visoo-visual-source-inner">{children}</div>
  </details>;
}

export function ContextBoards({ language }: { language: Language }) {
  const zh = language === 'zh';
  return <>
    <div className="visoo-boards visoo-boards-three visoo-device-group">
      {deviceReferences.map(item => <StudyFigure key={item.file} item={item} language={language}/>)}
    </div>
    <figure className="visoo-position">
      <div className="visoo-position-plot">
        <StudyImage file="diagram-positioning.svg" size={[1000, 414]}
          caption={zh ? '定性图，VISOO 在随头部取景与手持主动取景间切换' : 'Qualitative map showing VISOO shifting from head-linked to handheld framing'}/>
        <span className="visoo-map-axis visoo-map-axis-y">{zh ? '双手可参与当前动作' : 'Hands available for the activity'}</span>
        <span className="visoo-map-axis visoo-map-axis-x">{zh ? '机位可独立调整' : 'Independently directed'}</span>
        <span className="visoo-map-point visoo-map-point-wear">{zh ? 'VISOO · 佩戴' : 'VISOO · worn'}</span>
        <span className="visoo-map-point visoo-map-point-hand">{zh ? 'VISOO · 手持' : 'VISOO · handheld'}</span>
        <span className="visoo-map-point visoo-map-point-meta">Ray-Ban Meta</span>
        <span className="visoo-map-point visoo-map-point-gopro">GoPro</span>
        <span className="visoo-map-point visoo-map-point-dji">Osmo Pocket</span>
      </div>
      <figcaption>{zh ? '品类定位示意。按图中使用方式比较，位置为定性判断。' : 'A qualitative comparison of the use configurations shown above.'}</figcaption>
    </figure>
  </>;
}

export function ScenarioBoard({ language }: { language: Language }) {
  const [pov, glasses, handheld] = sceneReferences;
  return <div className="visoo-boards visoo-scenarios">
    <StudyFigure item={pov} language={language}/>
    <div className="visoo-boards visoo-scenario-secondary">
      <StudyFigure item={glasses} language={language}/>
      <StudyFigure item={handheld} language={language}/>
    </div>
  </div>;
}

export function SketchBoard({ language }: { language: Language }) {
  return <div className="visoo-boards visoo-boards-three visoo-sketch-board">
    {sketchStudies.map(item => <StudyFigure key={item.file} item={item} language={language}/>)}
  </div>;
}

export function ConceptBoard({ language }: { language: Language }) {
  return <div className="visoo-boards visoo-boards-three visoo-concept-board">
    {conceptSteps.map(item => <StudyFigure key={item.file} item={item} language={language}/>)}
  </div>;
}

export function ModuleBoard({ language }: { language: Language }) {
  return <figure className="visoo-module-figure">
    <div className="visoo-module-picture">
      <StudyImage file="diagram-module-relationships.svg" size={[1200, 430]}
        caption={language === 'zh' ? '模块关系示意，双记录模块分别连接镜架与充电盒，握柄位于充电盒下方' : 'The twin recording modules connect to the frame or the charging case and grip'}/>
      <StudyImage file={recordingModulesCutout.file} size={recordingModulesCutout.size}
        caption={recordingModulesCutout.label[language]} className="visoo-module-cutout"/>
    </div>
    <figcaption className="visoo-boards visoo-boards-three visoo-module-keys">
      {moduleLabels.map(item => <div key={item.title.en}><span>{item.title[language]}</span><p>{item.note[language]}</p></div>)}
    </figcaption>
  </figure>;
}

export function ExperienceBoard({ language }: { language: Language }) {
  return <div className="visoo-boards visoo-boards-three visoo-flow-board">
    {useSequence.map(item => <StudyFigure key={item.file} item={item} language={language}/>)}
  </div>;
}

export function FinishBoard({ language }: { language: Language }) {
  const zh = language === 'zh';
  return <>
    <div className="visoo-boards visoo-detail-board">
      <StudyFigure item={detailStudies[0]} language={language} mark="joint"/>
      <StudyFigure item={detailStudies[1]} language={language} mark="window"/>
    </div>
    <figure className="visoo-cmf-board">
      <div className="visoo-boards visoo-boards-three">
        {cmfSamples.map(item => <div key={item.color}>
          <div className="visoo-cmf-sample" style={{ backgroundColor: item.color }} aria-hidden="true"/>
          <span>{item.label[language]}</span><p>{item.note[language]}</p>
        </div>)}
      </div>
      <figcaption>{zh ? 'CMF 观感取自渲染，实际材料与工艺待确认。' : 'CMF appearance sampled from the renders. Actual materials and finishes are pending confirmation.'}</figcaption>
    </figure>
  </>;
}

export function VisualSources({ language }: { language: Language }) {
  const zh = language === 'zh';
  return <SourceContact label={zh ? '外部图片来源与许可' : 'External photo sources and licenses'}>
    <ul className="visoo-photo-credits">
      {[...deviceReferences, ...sceneReferences].map(item => <li key={item.file}>
        <a href={item.source} target="_blank" rel="noreferrer">{item.label[language]}</a>
        <span>{item.author}</span>
        <a href={item.license.url} target="_blank" rel="noreferrer">{item.license.name}</a>
        <span>{item.treatment[language]}</span>
      </li>)}
    </ul>
  </SourceContact>;
}
