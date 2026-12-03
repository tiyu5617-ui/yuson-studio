"use client";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/lib/projects";
import { workLocation } from "@/lib/site-profile";
import { CaseStudy } from "@/components/portfolio-experience";
type PreviewLayer = { src: string; projectId: string };
export default function EditorialHome() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [layers, setLayers] = useState<[PreviewLayer | null, PreviewLayer | null]>([null, null]);
  const [activeLayer, setActiveLayer] = useState(0);
  const [stageEntering, setStageEntering] = useState(false);
  const [incomingStageId, setIncomingStageId] = useState<string | null>(null);
  const layerRef = useRef(0); const openerRef = useRef<HTMLButtonElement | null>(null); const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preview = projects.find(p => p.id === hoveredId) ?? null; const active = projects.find(p => p.id === selectedId) ?? null; const activeIndex = active ? projects.indexOf(active) : -1;
  useEffect(() => { projects.forEach(p => { const image = new Image(); image.src = p.cover; }); return () => { if (timer.current) clearTimeout(timer.current); }; }, []);
  useEffect(() => { if (!preview) return; let cancelled = false; const image = new Image(); image.src = preview.cover; image.decode?.().catch(() => undefined).finally(() => { if (cancelled) return; const next = layerRef.current === 0 ? 1 : 0; setLayers(current => { const layers: [PreviewLayer | null, PreviewLayer | null] = [...current] as [PreviewLayer | null, PreviewLayer | null]; layers[next] = { src: preview.cover, projectId: preview.id }; return layers; }); layerRef.current = next; setActiveLayer(next); }); return () => { cancelled = true; }; }, [preview]);
  const begin = (id: string) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setHoveredId(id), 80); };
  const clear = () => { if (timer.current) clearTimeout(timer.current); setHoveredId(null); };
  const open = (id: string, button: HTMLButtonElement) => { openerRef.current = button; setHoveredId(id); setStageEntering(true); setSelectedId(id); requestAnimationFrame(() => setStageEntering(false)); };
  const close = () => { setSelectedId(null); setHoveredId(null); requestAnimationFrame(() => openerRef.current?.focus()); };
  const switchStage = (id: string) => { if (id === selectedId || incomingStageId) return; setIncomingStageId(id); window.setTimeout(() => { setSelectedId(id); setIncomingStageId(null); }, 480); };
  const next = () => { if (activeIndex >= 0) switchStage(projects[(activeIndex + 1) % projects.length].id); };
  return <><div className="editorial-shell" onMouseLeave={clear}>
    <header className="editorial-header"><a href="#top" className="editorial-wordmark">YUSON</a><span>Industrial Designer / {workLocation.en}</span><nav aria-label="Main navigation"><a href="#work">Work</a><a href="#about">About</a><a href="mailto:hello@yuson.design">Contact</a></nav></header>
    <main id="top" className="editorial-main"><section className="editorial-intro"><p>Selected work / 2021—2026</p><h1>Objects, systems<br /><em>and everyday futures.</em></h1><p className="editorial-intro-copy">An industrial design practice working between physical form, intelligent systems and the quiet details of daily life.</p></section>
      <section id="work" className="editorial-grid" aria-label="Selected projects">{projects.map((p, i) => <button key={p.id} type="button" className={`editorial-project editorial-project-${(i % 5) + 1}`} onMouseEnter={() => begin(p.id)} onFocus={() => setHoveredId(p.id)} onMouseLeave={clear} onClick={e => open(p.id, e.currentTarget)} aria-label={`Preview ${p.title}; open project on click`}><span className="editorial-project-image"><img src={p.cover} alt="" loading="lazy" /></span><span className="editorial-project-meta"><span>{String(i + 1).padStart(2, "0")}</span><strong>{p.title}</strong><span>{p.year}</span></span></button>)}</section>
      <section id="about" className="editorial-about"><p>About / YUSON</p><p>Industrial designer exploring intelligent hardware, robotics and physical experiences that remain human.</p></section></main>
    <div className={`preview-layer ${preview ? "is-visible" : ""}`} aria-hidden={!preview}>{layers.map((layer, i) => layer ? <img key={`${layer.projectId}-${i}`} src={layer.src} alt="" className={`preview-media ${activeLayer === i ? "is-active" : ""}`} /> : null)}{preview && <div className="preview-caption"><span>Preview</span><strong>{preview.title}</strong></div>}</div>
  </div>{active && <><div className="stage-mini-index" aria-label="Project index">{projects.map(project => <button key={project.id} type="button" className={project.id === active.id ? "is-active" : ""} onClick={() => switchStage(project.id)} aria-label={`Switch to ${project.title}`}><img src={project.cover} alt="" /></button>)}</div><CaseStudy project={active} number={activeIndex + 1} onClose={close} onNext={next} transitionPhase={stageEntering ? "OPENING_PROJECT" : "PROJECT_OPEN"} />{incomingStageId && <div className="stage-incoming" aria-hidden="true"><img src={projects.find(project => project.id === incomingStageId)?.cover ?? ""} alt="" /></div>}</>}</>;
}
