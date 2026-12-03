"use client";

import { flushSync } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects, type Project } from "@/lib/projects";
import { workLocation } from "@/lib/site-profile";

type Mode = "breathing" | "index";
type Language = "en" | "zh";
const ui = {
  en: { discipline: "Industrial designer", work: "WORK", about: "ABOUT", contact: "CONTACT", independent: "Independent practice / Future products", stageTitle: "Intelligence,", stageTitle2: "made physical.", stageIntro: "I design physical products for a world where intelligence becomes part of everyday life.", selected: "Selected work", selectedSub: "Objects, systems and product questions.", breathingNote: "A selection of work and ongoing questions.", indexNote: "Move through the work.", viewAll: "View all work", return: "Return to breathing view", aboutHeading: "About the designer", aboutTitle: "Making room for intelligence in ordinary life.", aboutP1: "I am an industrial designer exploring intelligent hardware, robotics and the physical experiences that may shape future living.", aboutP2: "I am interested in how useful technology can be present without becoming intrusive, and how future products can remain unmistakably human.", back: "Back to page", previous: "Previous", year: "Year", role: "Role", type: "Type", project: "Project", field: "Field", contribution: "Contribution", credits: "Credits", next: "Next project", film: "Project film", development: "Development", decisions: "Design decisions", outcome: "Outcome", designer: "Designer", category: "Category" },
  zh: { discipline: "工业设计师", work: "工作", about: "关于", contact: "联系", independent: "独立实践 / 未来产品", stageTitle: "让智能", stageTitle2: "成为实体。", stageIntro: "为智能进入日常生活的未来，设计真实的物理产品。", selected: "精选作品", selectedSub: "物件、系统，以及关于产品的问题。", breathingNote: "作品与持续探索。", indexNote: "浏览作品。", viewAll: "查看全部作品", return: "返回呼吸视图", aboutHeading: "关于设计师", aboutTitle: "为日常生活中的智能留出空间。", aboutP1: "我是一名工业设计师，关注智能硬件、机器人，以及塑造未来生活的物理体验。", aboutP2: "我思考如何让有用的技术自然存在而不造成打扰，也让未来产品保留鲜明的人性。", back: "返回首页", previous: "上一个", year: "年份", role: "角色", type: "类型", project: "项目", field: "领域", contribution: "参与内容", credits: "署名", next: "下一个项目", film: "项目视频", development: "开发过程", decisions: "设计决策", outcome: "成果", designer: "设计师", category: "类别" }
} as const;
type Localized = { en: string; zh?: string };
const projectContent: Record<string, Partial<Record<"intro"|"context"|"intent"|"outcome"|"note", Localized>> & { process?: Localized[]; decisions?: Localized[] }> = {
  visoo: { intro:{en:"A recording system that lets eyewear remain eyewear.",zh:"让眼镜保持眼镜形态的记录系统。"}, context:{en:"For people who wear glasses throughout the day, putting cameras and batteries into the frame ties charging to vision.",zh:"拍摄正在变得更轻、更随身。\n\n随着摄像头与电子元件不断小型化，拍摄不再只依赖传统相机。手机、运动相机与小型手持设备，让记录逐渐进入更日常、更即时的使用状态。\n\n相比画质或功能的持续增加，我更关注拍摄设备与人的关系正在如何变化。"}, intent:{en:"Separate the energy-intensive recording function from the glasses, while keeping capture ready for ordinary life.",zh:"当相机从手中进一步来到身体上，眼镜提供了一种特殊的可能——它天然处于人的观看视角。"}, outcome:{en:"A flexible everyday recording system combining glasses, camera modules and a charging case.",zh:"将眼镜、摄像模块与充电盒结合为灵活的日常记录系统。"} },
  "eufy-c15": { intro:{en:"A quieter, lower expression of an intelligent garden tool.",zh:"更安静、更低姿态的智能园艺工具。"}, context:{en:"C15 was developed for smaller residential lawns and entry-level users.",zh:"C15 面向小型住宅草坪与入门用户开发。"}, intent:{en:"Build a recognizably intelligent and reliable product around a new chassis and front sensing area.",zh:"围绕全新底盘与前部感知区域，构建清晰、可靠的智能产品。"}, outcome:{en:"A lower, more stable identity inside the eufy product family.",zh:"在 eufy 产品家族中建立更低、更稳定的产品形象。"} },
  node: { intro:{en:"An inquiry into the physical entry point for intelligence.",zh:"对智能进入物理世界的入口展开探索。"}, context:{en:"A modular AI interface studied through ergonomic mockups, interaction tests and a manufacturable hardware architecture.",zh:"通过人体工学模型、交互测试与可制造的硬件架构，研究模块化 AI 界面。"}, intent:{en:"Give an emerging intelligence a tangible, usable object form.",zh:"为新兴智能赋予可触摸、可使用的物件形态。"} },
  moca: { intro:{en:"Seventeen wearable nodes, considered as one portable system.",zh:"将十七个可穿戴节点视为一个便携系统。"}, context:{en:"Conventional optical motion capture depends on fixed environments, markers and calibration.",zh:"传统光学动作捕捉依赖固定环境、标记点与校准。"}, intent:{en:"Make deployment, body-point recognition, recovery and charging legible as one workflow.",zh:"让部署、身体点位识别、收纳与充电成为清晰连贯的流程。"}, outcome:{en:"A portable full-body capture proposal whose hardware, storage and use sequence are designed together.",zh:"一个将硬件、收纳与使用流程共同设计的便携式全身捕捉方案。"} },
  origo: { intro:{en:"Performance expressed with restraint and structural precision.",zh:"以克制与结构精度表达性能。"}, context:{en:"AI creation and mobile workstation use occupy a space between business and gaming laptops.",zh:"AI 创作与移动工作站使用介于商务本与游戏本之间。"}, intent:{en:"Translate Origin into a professional product identity without overt gaming codes.",zh:"将 Origin 转化为专业产品身份，不依赖明显的游戏化符号。"}, outcome:{en:"A high-performance laptop with a quieter, more professional sense of power.",zh:"一台以更安静、更专业方式表达性能的高性能笔记本。"} },
  "mova-fresh-20": { intro:{en:"Two expressions of one oral-care product language.",zh:"同一口腔护理产品语言的两种表达。"}, context:{en:"The Fresh 20 family connects intelligent feedback with an everyday personal-care object.",zh:"Fresh 20 系列将智能反馈融入日常个人护理产品。"}, intent:{en:"Present the two products together as related decisions while preserving distinct interaction and form.",zh:"将两款产品作为关联设计决策共同呈现，同时保留各自的交互与形态。"} },
  hyperpet: { intro:{en:"A connected care object for the home and its animals.",zh:"为家庭与宠物打造的连接式照护产品。"}, context:{en:"A cat litter box with sensing and deodorization designed to make care clearer for owners.",zh:"一款带有感知与除臭功能的猫砂盆，让宠物照护对主人更清晰。"} },
  carebene: { intro: { en: "A folding rollator for everyday mobility and storage.", zh: "面向日常移动与收纳的折叠助行车。" } },
  qinliy: {
    intro: { en: "A small domestic object, shaped around water and care.", zh: "一个围绕饮水与日常照护设计的小型家居产品。" },
    context: { en: "The study asks how a pet fountain might sit comfortably beside furniture while keeping water behavior and daily maintenance understandable.", zh: "这个研究思考宠物饮水机如何自然地融入家具环境，同时让水流状态与日常维护一目了然。" },
    intent: { en: "Balance the pet's drinking experience with refilling, disassembly and cleaning rituals.", zh: "在宠物饮水体验与补水、拆解、清洁之间建立平衡。" },
    process: [
      { en: "Mapped the moments of drinking, refilling and cleaning around an ordinary home routine.", zh: "梳理日常家庭中饮水、补水与清洁的使用时刻。" },
      { en: "Explored a softened basin and visible flow cue to make the object feel calm and legible.", zh: "探索柔和的水盆形态与可见水流提示，让产品更平静、更易理解。" },
      { en: "Tested compact proportions and access points for a quieter relationship beside furniture.", zh: "测试紧凑比例与操作开口，使产品能安静地置于家具旁。" }
    ],
    decisions: [
      { en: "A softened basin form reduces the visual weight of the appliance.", zh: "柔和的水盆形态降低了设备的视觉重量。" },
      { en: "A visible flow cue makes water movement easier to read.", zh: "可见的水流提示让水的运动更容易被理解。" },
      { en: "The compact structure considers ordinary refill and cleaning actions.", zh: "紧凑结构回应了日常补水与清洁动作。" }
    ],
    outcome: { en: "A cat fountain design study expressed through form, water flow and everyday maintenance.", zh: "一个通过形态、水流与日常维护展开的猫咪饮水机设计研究。" }
  }
};
function localized(value: Localized | string | undefined, language: Language) { return typeof value === "string" ? value : value?.[language] ?? value?.en ?? value?.zh ?? ""; }
function transition(update: () => void) {
  // The page-stack CSS transition owns HOME → PROJECT motion.  A browser
  // View Transition snapshot would capture the freshly mounted white case
  // surface and briefly show it before its content paints.
  // Update synchronously so the complete project opening enters as one layer.
  flushSync(update);
}

function AssetImage({ src, alt, className = "", style }: { src: string; alt: string; className?: string; style?: CSSProperties }) {
  return <img src={src} alt={alt} className={className} style={style} loading="eager" decoding="async" />;
}

export function CaseStudy({ project, number, onClose, onNext, onPrevious, transitionPhase = "PROJECT_OPEN", language = "en", onLanguageToggle }: { project: Project; number: number; onClose: () => void; onNext: () => void; onPrevious?: () => void; transitionPhase?: string; language?: Language; onLanguageToggle?: () => void }) {
  const t = ui[language];
  const copy = projectContent[project.id] ?? {};
  const intro = localized(copy.intro ?? project.intro, language);
  const context = localized(copy.context ?? project.context, language);
  const intent = localized(copy.intent ?? project.intent, language);
  const outcome = localized(copy.outcome ?? project.outcome, language);
  const process = copy.process?.map(item => localized(item, language)) ?? project.process ?? [];
  const decisions = copy.decisions?.map(item => localized(item, language)) ?? project.decisions ?? [];
  const closeRef = useRef<HTMLButtonElement>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);
  useEffect(() => {
    setCreditsOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", handleKey); };
  }, [onClose]);

  return (
    <section className={`case-view project-${project.id} phase-${transitionPhase.toLowerCase()} lang-${language}`} style={{ "--opening-cover": `url(${project.cover})` } as CSSProperties} role="dialog" aria-modal="true" aria-label={`${project.title} project`}>
      <div className="case-scroll" key={project.id}>
        <header className="case-header">
          <div className="case-header-actions"><button ref={closeRef} type="button" className="text-button back-button" onClick={onClose}><span aria-hidden="true">←</span> {t.back}</button>{onPrevious && <button type="button" className="text-button case-prev" onClick={onPrevious}>{t.previous}</button>}</div>
          <span className="case-header-name">YUSON</span>
          <span className="case-header-count">{String(number).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} {onLanguageToggle && <button type="button" className="language-toggle case-language-toggle" onClick={onLanguageToggle} aria-label={language === "en" ? "切换到中文" : "Switch to English"}>{language === "en" ? "中" : "EN"}</button>}</span>
        </header>
        <div className="case-intro frame">
            <div className="case-title-row"><div><p className="case-category">{project.category}</p><h1 style={{ viewTransitionName: `title-${project.id}` }}>{project.title}</h1></div></div>
          <p className="case-lead">{intro}</p>
          <div className="case-meta-baseline"><div><span>{t.year}</span><strong>{project.year}</strong></div><div><span>{t.role}</span><strong>{project.role ?? "Industrial design"}</strong></div><div><span>{t.type}</span><strong>{project.category}</strong></div></div>
        </div>
        <div className="case-hero-media">
          {project.video && (project.id === "visoo" || project.id === "eufy-c15") ? <video src={project.video} poster={project.cover} className="case-hero-image" autoPlay muted loop playsInline preload="metadata" aria-label={`${project.title} product film`} style={{ viewTransitionName: `project-${project.id}`, objectPosition: project.coverPosition }} /> : <AssetImage src={project.cover} alt={`${project.title} product image`} className="case-hero-image" style={{ viewTransitionName: `project-${project.id}`, objectPosition: project.coverPosition }} />}
        </div>
        <div className="case-body frame">
          <div className="case-overview">
            <div className="case-facts">
              <div><span>{t.project}</span><strong>{project.title}</strong></div>
              <div><span>{t.year}</span><strong>{project.year}</strong></div>
              <div><span>{t.field}</span><strong>{project.category}</strong></div>
              {project.role && <div><span>{t.contribution}</span><strong>{project.role}</strong></div>}
            </div>
            <div className="case-statement"><p>{context}</p>{intent && <p>{intent}</p>}</div>
          </div>
          <div className="case-credits-wrap">
            <button type="button" className="case-credits-toggle" onClick={() => setCreditsOpen(open => !open)} aria-expanded={creditsOpen}>{t.credits} <span aria-hidden="true">{creditsOpen ? "−" : "+"}</span></button>
            {creditsOpen && <div className="case-credits"><div><span>Designer</span><strong>Yuan Yongcong</strong></div><div><span>Category</span><strong>{project.category}</strong></div><div><span>Year</span><strong>{project.year}</strong></div></div>}
          </div>
          {project.video && <figure className="case-video-block"><video src={project.video} controls playsInline preload="metadata" poster={project.cover} aria-label={`${project.title} ${t.film}`} /><figcaption>{t.film}</figcaption></figure>}
          {project.gallery.length > 0 && <div className={`case-gallery ${project.id === "mova-fresh-20" ? "case-gallery--mova" : project.id === "eufy-c15" ? "case-gallery--eufy" : ""}`}>
            {project.gallery.map((image, index) => <figure className="case-gallery-item" key={`${project.id}-${image}-${index}`}><AssetImage src={image} alt={`${project.title} design image ${index + 1}`} /></figure>)}
          </div>}
          {(process.length || decisions.length || outcome) && <div className="case-thinking">
            {process.length ? <section className="case-thinking-block"><h2>{t.development}</h2><ol>{process.map(step => <li key={step}>{step}</li>)}</ol></section> : null}
            {decisions.length ? <section className="case-thinking-block"><h2>{t.decisions}</h2><ol>{decisions.map(decision => <li key={decision}>{decision}</li>)}</ol></section> : null}
            {outcome ? <section className="case-thinking-block case-outcome"><h2>{t.outcome}</h2><p>{outcome}</p></section> : null}
          </div>}
          {project.note && <p className="case-note">{project.note}</p>}
          {project.links?.length ? <div className="case-links">{project.links.map(link => <a href={link.url} key={link.url} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span></a>)}</div> : null}
        </div>
        <footer className="case-footer frame"><button type="button" className="next-project" onClick={onNext}><span>{t.next}</span><strong>{projects[number % projects.length].title}</strong><span aria-hidden="true">↗</span></button></footer>
      </div>
    </section>
  );
}

export default function PortfolioExperience() {
  const [mode, setMode] = useState<Mode>("breathing");
  const [language, setLanguage] = useState<Language>("en");
  const [hovered, setHovered] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const active = projects.find(project => project.id === selectedId) ?? null;
  const activeIndex = active ? projects.indexOf(active) : -1;
  const t = ui[language];

  const showIndex = () => { setMode("index"); setHovered(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const openProject = (id: string) => transition(() => { setMode("index"); setSelectedId(id); });
  const closeProject = () => {
    transition(() => setSelectedId(null));
    requestAnimationFrame(() => openerRef.current?.focus());
  };
  const nextProject = () => transition(() => setSelectedId(projects[(activeIndex + 1) % projects.length].id));
  const column = hovered === null ? null : hovered % 3;
  const row = hovered === null ? null : Math.floor(hovered / 3);
  const gridStyle = {
    "--c1": column === 0 ? "1.65fr" : "1fr", "--c2": column === 1 ? "1.65fr" : "1fr", "--c3": column === 2 ? "1.65fr" : "1fr",
    "--r1": row === 0 ? "1.7fr" : "1fr", "--r2": row === 1 ? "1.7fr" : "1fr", "--r3": row === 2 ? "1.7fr" : "1fr",
  } as CSSProperties;

  return <>
    <div className={`portfolio-page mode-${mode}`} inert={Boolean(active)}>
      <header className="site-header frame">
        <button className="wordmark" type="button" onClick={() => { setMode("breathing"); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="YUSON, return to beginning">YUSON<span className="wordmark-dot">.</span></button>
        <span className="header-discipline">{t.discipline} / {workLocation[language]}</span>
        <nav aria-label="Main navigation">
          <button type="button" className={`nav-link ${mode === "index" ? "is-current" : ""}`} onClick={showIndex}>{t.work} <span>({projects.length.toString().padStart(2, "0")})</span></button>
          <a className="nav-link" href="#about">{t.about}</a>
          <a className="nav-link nav-contact" href="mailto:hello@yuson.design">{t.contact} <span aria-hidden="true">↗</span></a>
          <button type="button" className="language-toggle" onClick={() => setLanguage(current => current === "en" ? "zh" : "en")} aria-label={language === "en" ? "切换到中文" : "Switch to English"}>{language === "en" ? "中" : "EN"}</button>
        </nav>
      </header>
      <main>
        <section className="stage frame" aria-labelledby="main-title">
          <div className="stage-heading"><div className="stage-heading-main"><p className="eyebrow">{t.independent}</p><h1 id="main-title">{t.stageTitle}<br /><em>{t.stageTitle2}</em></h1></div><p className="stage-intro">{t.stageIntro}</p></div>
          <div className="work-heading" aria-hidden={mode !== "index"}><span>Selected work</span><p>Objects, systems and product questions.</p></div>
          <div className="project-grid" style={gridStyle} onMouseLeave={() => setHovered(null)}>
            {projects.map((project, index) => <button
              className={`project-tile ${hovered === index && mode === "index" ? "is-explored" : ""}`}
              key={project.id} type="button" aria-label={`Open ${project.title} project`}
              tabIndex={mode === "breathing" && index > 2 ? -1 : 0}
              onMouseEnter={() => mode === "index" && setHovered(index)}
              onFocus={() => mode === "index" && setHovered(index)}
              onClick={(event) => { openerRef.current = event.currentTarget; openProject(project.id); }}>
              <span className="tile-image-wrap"><AssetImage src={project.cover} alt="" className="tile-image" style={{ viewTransitionName: selectedId ? "none" : `project-${project.id}`, objectPosition: project.coverPosition }} /></span>
              <span className="tile-caption"><span className="tile-number">{String(index + 1).padStart(2, "0")}</span><strong>{project.title}</strong><span className="tile-category">{project.category}</span><span className="tile-year">{project.year}</span></span>
            </button>)}
          </div>
          <div className="stage-bottom"><span>{mode === "breathing" ? t.breathingNote : t.indexNote}</span><button type="button" className="stage-index-link" onClick={mode === "breathing" ? showIndex : () => setMode("breathing")}>{mode === "breathing" ? t.viewAll : t.return} <span aria-hidden="true">↗</span></button></div>
        </section>
        <section className="about-section frame" id="about" aria-labelledby="about-title">
          <div className="about-heading"><span>About the designer</span><span>YUSON / 袁永聪</span></div>
          <div className="about-layout"><div className="about-portrait"><AssetImage src="/yuson-portrait.webp" alt="Portrait of YUSON" /></div><div className="about-copy">
            <h2 id="about-title">Making room for intelligence in ordinary life.</h2>
            <p>I am an industrial designer exploring intelligent hardware, robotics and the physical experiences that may shape future living. My work moves between product form, system thinking, visual storytelling and AI-assisted exploration.</p>
            <p>I am interested in how useful technology can be present without becoming intrusive, and how future products can remain unmistakably human.</p>
            <div className="about-history"><div><span>2023–2026</span><strong>Industrial Designer, SUOSI</strong></div><div><span>2021–2023</span><strong>Industrial Designer, Shejizou</strong></div><div><span>2020–2021</span><strong>Industrial Design Intern, Zero Gravity</strong></div><div><span>Education</span><strong>Product Design, Huizhou University</strong></div></div>
            <a className="about-email" href="mailto:hello@yuson.design">hello@yuson.design <span aria-hidden="true">↗</span></a>
          </div></div>
        </section>
      </main>
      <footer className="site-footer frame"><span>YUSON</span><span>Industrial design for future living</span><a href="mailto:hello@yuson.design">Get in touch ↗</a></footer>
    </div>
    {active && <CaseStudy project={active} number={activeIndex + 1} onClose={closeProject} onNext={nextProject} language={language} />}
  </>;
}
