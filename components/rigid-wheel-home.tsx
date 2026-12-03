"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { projects } from "@/lib/projects";
import { workLocation } from "@/lib/site-profile";

type WheelStyle = CSSProperties & Record<`--${string}`, string | number>;

const modes: Record<
  string,
  { position: string; scale: number; x: string; y: string; brightness: number; contrast: number; saturate: number }
> = {
  visoo: { position: "50% 48%", scale: 1.28, x: "-1vw", y: "-3vh", brightness: 0.88, contrast: 1.04, saturate: 0.93 },
  "eufy-c15": { position: "51% 58%", scale: 1.3, x: "1vw", y: "-2vh", brightness: 0.9, contrast: 1.05, saturate: 0.94 },
  node: { position: "50% 52%", scale: 1.2, x: "-2vw", y: "1vh", brightness: 0.9, contrast: 1.04, saturate: 0.94 },
  moca: { position: "50% 52%", scale: 1.22, x: "0vw", y: "-1vh", brightness: 0.89, contrast: 1.05, saturate: 0.92 },
  qinliy: { position: "50% 53%", scale: 1.24, x: "1vw", y: "-3vh", brightness: 0.9, contrast: 1.04, saturate: 0.94 },
  origo: { position: "50% 50%", scale: 1.25, x: "-1vw", y: "1vh", brightness: 0.88, contrast: 1.05, saturate: 0.93 },
  "mova-fresh-20": { position: "50% 48%", scale: 1.3, x: "0vw", y: "-3vh", brightness: 0.9, contrast: 1.04, saturate: 0.94 },
  hyperpet: { position: "50% 50%", scale: 1.22, x: "-1vw", y: "0vh", brightness: 0.89, contrast: 1.05, saturate: 0.93 },
  carebene: { position: "50% 52%", scale: 1.08, x: "0", y: "0", brightness: 1, contrast: 1, saturate: 1 },
};

const DEBUG_WHEEL = false;
const ACTIVE_ANGLE = 0;
const ANGLE_STEP = 360 / projects.length;
const PROJECT_ANGLES = projects.map((_, index) => index * ANGLE_STEP);
// Debug layout keeps the requested five projects on one continuous visible arc.
// Every slot still uses the exact same center/radius transform in CSS.
const DEBUG_ANGLES = [-45, -22.5, 0, 22.5, 45, 90, 135, 180, 225];
const ENTRY_TURN = -18;
const FOCUS_ANGLE = 0;

type DiscoveryProps = {
  language: "en" | "zh";
  suspended: boolean;
  onOpenProject: (id: string) => void;
  onNavigate: (path: string) => void;
  onLanguageToggle: () => void;
};

const introsZh: Record<string, string> = {
  visoo: "让眼镜保持眼镜形态的记录系统。",
  "eufy-c15": "更安静、更低姿态的智能园艺工具。",
  node: "探索智能进入物理世界的入口。",
  moca: "将十七个可穿戴节点组成一个便携系统。",
  qinliy: "围绕饮水与日常照护设计的家居产品。",
  origo: "以克制与结构精度表达性能。",
  "mova-fresh-20": "同一口腔护理产品语言的两种表达。",
  hyperpet: "为家庭与宠物打造的连接式照护产品。",
  carebene: "面向日常移动与收纳的折叠助行车。",
};

export default function RigidWheelHome({ language, suspended, onOpenProject, onNavigate, onLanguageToggle }: DiscoveryProps) {
  const [activeId, setActiveId] = useState(projects[0].id);
  const [wheelIndex, setWheelIndex] = useState(0);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [backgroundBlur, setBackgroundBlur] = useState(0);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelIndexRef = useRef(0);
  const rotationRef = useRef(0);
  const targetRotationRef = useRef(0);
  const velocityRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  const activeProject = projects.find((project) => project.id === activeId) ?? projects[0];
  const effectiveRotation = DEBUG_WHEEL ? 0 : wheelRotation + (expanded ? 0 : ENTRY_TURN);

  useEffect(() => {
    if (DEBUG_WHEEL) {
      setExpanded(true);
      return;
    }
    const firstFrame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setExpanded(true));
    });
    return () => cancelAnimationFrame(firstFrame);
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const selectProject = useCallback((nextIndex: number) => {
    if (nextIndex === wheelIndexRef.current) return;

    const desired = -PROJECT_ANGLES[nextIndex] + FOCUS_ANGLE;
    let target = desired;
    while (target - rotationRef.current > 180) target -= 360;
    while (target - rotationRef.current < -180) target += 360;
    wheelIndexRef.current = nextIndex;
    setWheelIndex(nextIndex);
    targetRotationRef.current = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      rotationRef.current = target;
      velocityRef.current = 0;
      setWheelRotation(target);
      setActiveId(projects[nextIndex].id);
      setIsRotating(false);
      setBackgroundBlur(0);
      return;
    }
    setIsRotating(true);
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    const tick = (now: number) => {
      const dt = Math.min((lastFrameRef.current ? now - lastFrameRef.current : 16.7) / 16.7, 2);
      lastFrameRef.current = now;
      const current = rotationRef.current;
      const diff = targetRotationRef.current - current;
      const springForce = diff * 0.016;
      velocityRef.current = (velocityRef.current + springForce * dt) * Math.pow(0.84, dt);
      const next = current + velocityRef.current * dt;
      rotationRef.current = next;
      setWheelRotation(next);
      setBackgroundBlur(Math.min(10, Math.abs(diff) * 0.14));
      const focusDistance = Math.abs(((PROJECT_ANGLES[nextIndex] + next + 180) % 360) - 180);
      if (focusDistance < 25) setActiveId(projects[nextIndex].id);
      if (Math.abs(diff) < 0.04) {
        rotationRef.current = targetRotationRef.current;
        setWheelRotation(targetRotationRef.current);
        setActiveId(projects[nextIndex].id);
        setIsRotating(false);
        setBackgroundBlur(0);
        velocityRef.current = 0;
        lastFrameRef.current = null;
        frameRef.current = null;
        return;
      }
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  }, []);

  const beginIntent = (index: number) => {
    if (suspended) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => selectProject(index), 190);
  };

  const cancelIntent = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };

  const open = (id: string, button: HTMLButtonElement) => {
    if (suspended) return;
    cancelIntent();
    openerRef.current = button;
    onOpenProject(id);
  };

  const styleFor = (id: string): CSSProperties => {
    const mode = modes[id] ?? modes.visoo;
    return {
      "--scale": mode.scale,
      "--x": mode.x,
      "--y": mode.y,
      "--background-blur": `${backgroundBlur}px`,
      objectPosition: mode.position,
      filter: `blur(${backgroundBlur}px) brightness(${mode.brightness}) contrast(${mode.contrast}) saturate(${mode.saturate})`,
    } as CSSProperties;
  };

  const wheelStyle: WheelStyle = {
    "--wheel-rotation": `${wheelRotation}deg`,
    "--entry-rotation": expanded ? "0deg" : `${ENTRY_TURN}deg`,
  };

  return (
    <>
      <div className="selector-page" data-active-project={activeId} data-wheel-state={isRotating ? "rotating" : "idle"} inert={suspended}>
        <header className="selector-header">
          <a className="selector-wordmark" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}>YUSON</a>
          <span className="selector-location">{language === "en" ? "Industrial Designer" : "工业设计师"} / {workLocation[language]}</span>
          <nav className="selector-nav" aria-label={language === "en" ? "Main navigation" : "主导航"}>
            <a href="#work">{language === "en" ? "Work" : "作品"}</a>
            {(["about", "resume", "contact"] as const).map((page) => <a key={page} href={`/${page}`} onClick={(event) => { if (event.metaKey || event.ctrlKey) return; event.preventDefault(); onNavigate(`/${page}`); }}>{language === "en" ? { about: "About", resume: "Resume", contact: "Contact" }[page] : { about: "关于", resume: "简历", contact: "联系" }[page]}</a>)}
            <button type="button" onClick={onLanguageToggle} aria-label={language === "en" ? "Switch to Chinese" : "切换为英文"}>{language === "en" ? "中文" : "EN"}</button>
          </nav>
        </header>

        <main className="selector-main" id="top">
          <div className="visual-field" aria-live="polite">
            {projects.map((project) => (
              <img key={project.id} className={`visual-layer ${activeId === project.id ? "is-active" : ""}`} src={project.cover} alt="" style={styleFor(project.id)} aria-hidden={activeId !== project.id} />
            ))}
            <button className="visual-hit" type="button" tabIndex={-1} aria-label={`Open ${activeProject.title} background`} onClick={(event) => open(activeProject.id, event.currentTarget)} />
          </div>

          <div className={`project-wheel ${expanded ? "is-expanded" : ""} ${DEBUG_WHEEL ? "debug-wheel" : ""}`} id="work" style={wheelStyle}>
            <div className="wheel-rotator">
              {projects.map((project, index) => {
                const slotAngle = DEBUG_WHEEL ? DEBUG_ANGLES[index] : PROJECT_ANGLES[index];
                const labelRotation = -(effectiveRotation + slotAngle);
                const angle = slotAngle + wheelRotation;
                const distance = Math.abs(((angle - FOCUS_ANGLE + 180) % 360) - 180);
                const normalized = Math.min(distance / 75, 1);
                const focus = 1 - normalized;
                const easedFocus = focus * focus;
                const cardScale = 0.78 + easedFocus * 0.97;
                const cardBlur = distance <= 25 ? distance / 25 : distance <= 45 ? 1 + (distance - 25) * 0.14 : distance <= 60 ? 3.8 + (distance - 45) * 0.2 : 6.8 + Math.min(distance - 60, 15) * 0.22;
                const cardOpacity = distance <= 25 ? 1 - distance * 0.01 : distance <= 45 ? 0.75 - (distance - 25) * 0.0175 : distance <= 60 ? 0.4 - (distance - 45) * 0.0167 : distance < 72 ? 0.15 * (1 - (distance - 60) / 12) : 0;
                const cardZ = Math.round(10 - 9 * Math.min(distance / 75, 1));
                // The focus slot is represented by the typography block below;
                // fade the image media out as it settles into that slot.
                const mediaOpacity = distance <= 18 ? Math.max(0, (distance - 2) / 16) : 1;
                const slotStyle: WheelStyle = { "--slot-angle": `${slotAngle}deg` };
                const labelStyle: WheelStyle = { "--label-rotation": `${labelRotation}deg`, "--card-scale": cardScale, "--card-blur": `${cardBlur}px`, "--card-opacity": cardOpacity, "--card-z": cardZ, "--card-media-opacity": mediaOpacity };

                return (
                  <div className="wheel-slot" style={slotStyle} key={project.id}>
                    <button
                      type="button"
                      className="wheel-label"
                      style={labelStyle}
                      tabIndex={index === wheelIndex ? -1 : 0}
                      aria-current={index === wheelIndex ? "true" : undefined}
                      aria-label={`Select ${project.title} project`}
                      onPointerEnter={() => beginIntent(index)}
                      onPointerLeave={cancelIntent}
                      onFocus={() => selectProject(index)}
                      onClick={(event) => {
                        if (index === wheelIndexRef.current && Math.abs(targetRotationRef.current - rotationRef.current) < 0.1) open(project.id, event.currentTarget);
                        else selectProject(index);
                      }}
                    >
                      <span className="project-card-media"><img src={project.cover} alt="" aria-hidden="true" /></span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className={`active-project-copy ${DEBUG_WHEEL ? "debug-hidden" : ""}`}
            key={activeProject.id}
            aria-live="polite"
            aria-label={`Open ${activeProject.title} project`}
            onClick={(event) => open(activeProject.id, event.currentTarget)}
          >
            <h2>{activeProject.title}</h2>
            <p>{language === "zh" ? introsZh[activeProject.id] : activeProject.intro}</p>
            <span>{activeProject.year}</span>
          </button>
        </main>
      </div>

    </>
  );
}
