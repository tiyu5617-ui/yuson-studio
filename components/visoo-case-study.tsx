"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/projects";

type Props = {
  project: Project;
  language: "en" | "zh";
  onClose: () => void;
  onNext: () => void;
  onLanguageToggle: () => void;
};

// English comes directly from lib/projects. Chinese translates the same source;
// section labels describe the supplied imagery, not additional research claims.
const zh = {
  statement: "让眼镜保持眼镜形态的记录系统。",
  context: "对于全天佩戴眼镜的人，将摄像头和电池装入镜架，会让充电与视力需求相互牵制。空间记录也需要比单一佩戴位置更自由的方式。",
  intent: "将高耗能的记录功能从眼镜中分离，同时让日常记录随时可用。",
  role: "产品定义、用户痛点梳理、模块结构、CMF 与视觉表现。",
  process: [
    "比较手机、运动相机、专用拍摄设备与智能眼镜对日常活动的打断，以及各自的实体存在感。",
    "形成由日常眼镜、可拆卸记录模块和充电盒组成的三部分系统。",
    "探索第一视角、手持与收纳状态之间的转换。",
  ],
  decisions: [
    "镜腿附近的磁吸模块，让眼镜保持可佩戴，也让摄像头能够独立拆卸。",
    "圆润、低体量的形态与浅色半透明材质，减轻系统的视觉存在感。",
    "记录模块可放回盒内充电，而使用者无需摘下眼镜。",
  ],
  outcome: "这一概念将眼镜、独立摄像模块与充电盒组合为一套灵活的日常记录系统。",
};

export default function VisooCaseStudy({ project, language, onClose, onNext, onLanguageToggle }: Props) {
  const isZh = language === "zh";
  const t = isZh ? zh : {
    statement: project.intro, context: project.context!, intent: project.intent!,
    role: project.role!, process: project.process!, decisions: project.decisions!, outcome: project.outcome!,
  };
  const [expandedImage, setExpandedImage] = useState<{ src: string; alt: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageOpener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!expandedImage) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      imageOpener.current?.focus({ preventScroll: true });
    };
  }, [expandedImage]);

  function visual(file: string, alt: string, className = "", width = 2800, height = 2800) {
    const src = `/projects/visoo/${file}`;
    return <figure className={`vc-figure ${className}`}>
      <button type="button" className="vc-image-button" aria-label={`${isZh ? "放大查看：" : "View full image: "}${alt}`} onClick={(event) => { imageOpener.current = event.currentTarget; setExpandedImage({ src, alt }); }}>
        <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      </button>
    </figure>;
  }

  return <article className={`vc-case lang-${language}`} aria-labelledby="visoo-title">
    <header className="vc-header">
      <a href="/" onClick={(event) => { if (event.metaKey || event.ctrlKey) return; event.preventDefault(); onClose(); }}>YUSON</a>
      <span>VISOO</span>
      <nav aria-label={isZh ? "案例导航" : "Case navigation"}>
        <button type="button" onClick={onLanguageToggle} aria-label={isZh ? "Switch to English" : "切换为中文"}>{isZh ? "EN" : "中文"}</button>
        <button type="button" onClick={onClose}>{isZh ? "关闭" : "Close"} ↗</button>
      </nav>
    </header>

    <main>
      <section className="vc-opening vc-frame">
        <h1 id="visoo-title" tabIndex={-1}>VISOO</h1>
        <p className="vc-statement">{t.statement}</p>
        <dl className="vc-metadata vc-grid">
          <div><dt>{isZh ? "年份" : "Year"}</dt><dd>{project.year}</dd></div>
          <div><dt>{isZh ? "设计职责" : "Contribution"}</dt><dd>{t.role}</dd></div>
          <div><dt>{isZh ? "类别" : "Category"}</dt><dd>{isZh ? "模块化记录系统" : project.category}</dd></div>
        </dl>
        <figure className="vc-hero vc-figure"><img src={project.cover} alt={isZh ? "VISOO 眼镜与独立记录模块正面全貌" : "VISOO eyewear and independent recording modules, front view"} width={2800} height={1572} fetchPriority="high" /></figure>
      </section>

      <section className="vc-premise vc-frame vc-grid" aria-labelledby="visoo-premise">
        <div className="vc-premise-copy vc-copy">
          <h2 id="visoo-premise">{isZh ? "日常眼镜，\n独立记录。" : "Everyday eyewear.\nIndependent recording."}</h2>
          <p>{t.context}</p>
          <p className="vc-direction">{t.intent}</p>
        </div>
        {visual("visoo-01.webp", isZh ? "佩戴状态下的镜架与镜腿记录模块" : "Eyewear and temple module in the wearing position", "vc-wearing", 2800, 3734)}
      </section>

      <section className="vc-system vc-frame" aria-labelledby="visoo-system">
        <div className="vc-section-heading"><h2 id="visoo-system">{isZh ? "拆开功能，\n保留日常。" : "Separate the function.\nKeep the everyday."}</h2><p>{t.process[1]}</p></div>
        <div className="vc-system-pair vc-grid">
          {visual("visoo-04.webp", isZh ? "记录模块与眼镜连接的俯视图" : "Recording modules attached to the eyewear, top view")}
          {visual("visoo-05.webp", isZh ? "记录模块拆卸后的独立组件" : "Independent modules detached from the frame")}
        </div>
      </section>

      <section className="vc-development vc-frame vc-grid" aria-labelledby="visoo-development">
        {visual("visoo-sketch-exploration.webp", isZh ? "镜架、记录模块和收纳盒的原始形态探索草图" : "Original form exploration sketches for the frame, modules and case", "vc-sketch", 1890, 1620)}
        <div className="vc-development-copy vc-copy"><h2 id="visoo-development">{isZh ? "形态与系统的推敲" : "Form & system development"}</h2><p>{t.process[0]}</p><p>{t.decisions[1]}</p></div>
      </section>

      <section className="vc-integration vc-frame" aria-labelledby="visoo-integration">
        <div className="vc-section-heading"><h2 id="visoo-integration">{isZh ? "连接处的设计" : "Designed at the connection."}</h2><p>{t.decisions[0]}</p></div>
        <div className="vc-integration-grid vc-grid">
          {visual("visoo-03.webp", isZh ? "VISOO 镜架与模块的斜向结构视图" : "Oblique view of the VISOO frame and recording modules", "vc-integration-main")}
          <div className="vc-detail-stack">
            {visual("visoo-06.webp", isZh ? "镜腿磁吸连接的局部细节" : "Detail of the magnetic connection near the temple")}
            {visual("visoo-07.webp", isZh ? "两枚独立记录模块" : "The two independent recording modules")}
          </div>
        </div>
      </section>

      <section className="vc-charging vc-frame vc-grid" aria-labelledby="visoo-charging">
        <div className="vc-charging-copy vc-copy"><h2 id="visoo-charging">{isZh ? "充电，不必摘下眼镜。" : "Recharge.\nKeep your glasses on."}</h2><p>{t.decisions[2]}</p></div>
        {visual("visoo-08.webp", isZh ? "充电盒与可收纳的记录模块" : "Charging case and removable recording modules", "vc-charging-main")}
        {visual("visoo-09.webp", isZh ? "充电盒完整竖幅展示" : "Complete portrait composition of the charging case", "vc-charging-portrait", 2800, 4978)}
      </section>

      <section className="vc-use vc-frame" aria-labelledby="visoo-use">
        <div className="vc-section-heading"><h2 id="visoo-use">{isZh ? "不止一种记录方式。" : "More than one point of view."}</h2><p>{t.process[2]}</p></div>
        <div className="vc-use-grid vc-grid">
          {visual("usage-wear.webp", isZh ? "第一视角佩戴记录" : "First-person capture with the eyewear", "", 894, 1593)}
          {visual("usage-handheld.webp", isZh ? "手持模式下的记录系统" : "The recording system in handheld mode", "", 879, 1584)}
          {visual("usage-tripod.png", isZh ? "支架模式下的记录系统" : "The recording system in tripod mode", "", 834, 1572)}
        </div>
      </section>

      <section className="vc-final vc-frame vc-grid" aria-labelledby="visoo-final">
        <div className="vc-final-copy vc-copy"><h2 id="visoo-final">{isZh ? "一套灵活的日常记录系统。" : "One system.\nAn everyday recording tool."}</h2><p>{t.outcome}</p></div>
        {visual("visoo-02.webp", isZh ? "最终眼镜与记录模块的完整正面产品展示" : "Complete front view of the final eyewear and recording modules", "vc-final-object")}
      </section>

      {project.video && <section className="vc-film vc-frame" aria-label={isZh ? "VISOO 产品影片" : "VISOO product film"}><video src={project.video} poster={project.cover} controls playsInline preload="none" /><p>{isZh ? "产品影片" : "Product film"}</p></section>}
    </main>

    <footer className="vc-footer vc-frame vc-grid">
      <div className="vc-credits"><h2>{isZh ? "项目署名" : "Credits"}</h2><p>YUSON</p><p>{t.role}</p>{project.links?.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{isZh ? "原始项目" : link.label} ↗</a>)}</div>
      <button className="vc-close" type="button" onClick={onClose}>← {isZh ? "返回首页" : "Close case"}</button>
      <button className="vc-next" type="button" onClick={onNext}><span>{isZh ? "下一个项目" : "Next project"}</span><strong>eufy C15 ↗</strong></button>
    </footer>

    {expandedImage && <dialog className="vc-lightbox" ref={dialogRef} aria-label={isZh ? "完整图片" : "Full image"} onCancel={(event) => { event.preventDefault(); setExpandedImage(null); }} onClick={(event) => { if (event.target === event.currentTarget) setExpandedImage(null); }}>
      <button type="button" autoFocus onClick={() => setExpandedImage(null)}>{isZh ? "关闭" : "Close"} ×</button>
      <img src={expandedImage.src} alt={expandedImage.alt} />
    </dialog>}
  </article>;
}
