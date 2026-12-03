"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/lib/projects";
import RigidWheelHome from "@/components/rigid-wheel-home";
import VisooCaseStudy from "@/components/visoo-case-study";

type Props = {
  project: Project | null;
  state: string;
  language: "en" | "zh";
  preparing: boolean;
  onOpenProject: (id: string) => void;
  onNavigate: (path: string) => void;
  onClose: () => void;
  onNext: () => void;
  onLanguageToggle: () => void;
  onTransitionComplete: () => void;
};

export default function DiscoveryCaseStack(props: Props) {
  const { project, state, language, onTransitionComplete } = props;
  const [exitScroll, setExitScroll] = useState(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const previousProject = useRef(Boolean(project));
  const moving = state === "ENTERING_PROJECT" || state === "EXITING_PROJECT";

  useEffect(() => {
    if (!moving) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Animationend owns the hand-off. This is a cleanup fallback for a stylesheet
    // reload or a motion preference change during the transition, not a loading delay.
    const fallback = window.setTimeout(onTransitionComplete, 800);
    return () => { document.body.style.overflow = previousOverflow; window.clearTimeout(fallback); };
  }, [moving, state, onTransitionComplete]);

  useEffect(() => {
    if (previousProject.current && !project) returnFocusRef.current?.focus({ preventScroll: true });
    previousProject.current = Boolean(project);
    if (project && state === "PROJECT_STAGE") document.getElementById("visoo-title")?.focus({ preventScroll: true });
  }, [project, state]);

  function open(id: string) {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    props.onOpenProject(id);
  }

  function close() {
    if (moving) return;
    setExitScroll(window.scrollY);
    props.onClose();
  }

  return <div className={`ys-page-stack ${project ? "has-case" : ""}`} data-state={state} style={{ "--case-exit-scroll": `${exitScroll}px` } as CSSProperties}>
    <div className="ys-home-plane" aria-hidden={Boolean(project) || undefined}>
      <RigidWheelHome language={language} suspended={Boolean(project) || props.preparing} onOpenProject={open} onNavigate={props.onNavigate} onLanguageToggle={props.onLanguageToggle} />
    </div>
    {project && <div className="ys-case-plane" inert={moving} onAnimationEnd={(event) => { if (event.target === event.currentTarget) onTransitionComplete(); }}>
      <div className="ys-case-content"><VisooCaseStudy project={project} language={language} onClose={close} onNext={props.onNext} onLanguageToggle={props.onLanguageToggle} /></div>
    </div>}
  </div>;
}
