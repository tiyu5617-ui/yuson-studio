import { carebeneRoot, carebeneSections } from './carebene-story';
import { mocaSuitRender } from './project-layouts';

export type Project = {
  id: string;
  title: string;
  category: string;
  year: string;
  cover: string;
  caseHero?: string;
  caseSubtitle?: string;
  cardImage?: string;
  cardVideo?: string | false;
  stageImage?: string;
  imageFit?: "contain" | "cover";
  imagePosition?: string;
  mediaBackground?: string;
  cardCoverFit?: "contain" | "cover";
  cardCoverPosition?: string;
  stageHeroFit?: "contain" | "cover";
  stageHeroPosition?: string;
  coverPosition?: string;
  intro: string;
  context?: string;
  intent?: string;
  role?: string;
  process?: string[];
  decisions?: string[];
  outcome?: string;
  gallery: string[];
  video?: string;
  links?: { label: string; labelZh?: string; url: string }[];
  sources?: { url: string; title: string; publishedDate: string; sourceType: "Behance"; usageRole: string; notes: string }[];
  sections?: { title: string; body: string }[];
  credits?: string;
  note?: string;
};

export const projects: Project[] = [
  {
    id: "visoo",
    title: "VISOO",
    category: "Modular recording system",
    year: "2024",
    cover: "/projects/visoo/visoo-hero.webp",
    intro: "A recording system that lets eyewear remain eyewear.",
    context: "VISOO explores spatial recording across first-person, handheld and stationary use. Camera modules attach magnetically to everyday eyewear or return to a battery case, allowing the recording device to move between different shooting situations.",
    intent: "Keep the camera independent of the frame, so wearing and standalone use can coexist.",
    role: "Product definition, user pain-point framing, modular structure, CMF and visualization.",
    process: [
      "Compared camera glasses, phones, action cameras and compact cameras as different recording formats.",
      "Developed a three-part system: everyday eyewear, detachable recording modules and a charging case.",
      "Explored the transition between first-person, handheld and stored capture.",
    ],
    decisions: [
      "A magnetic module near the temple keeps the frame wearable and the camera removable.",
      "Rounded, low-volume forms and pale translucent materials give the system a lighter presence.",
      "The module returns to the case for charging without taking the glasses off the user.",
    ],
    outcome: "The concept combines glasses, independent camera modules and a charging case into one flexible everyday recording system.",
    gallery: [
      "/projects/visoo/visoo-01.webp",
      "/projects/visoo/visoo-02.webp",
      "/projects/visoo/visoo-03.webp",
      "/projects/visoo/visoo-04.webp",
      "/projects/visoo/visoo-05.webp",
      "/projects/visoo/visoo-06.webp",
      "/projects/visoo/visoo-07.webp",
      "/projects/visoo/visoo-08.webp",
      "/projects/visoo/visoo-09.webp",
    ],
    video: "/projects/visoo/visoo-hero-video.mp4",
    credits: "YUSON / SUOSI · 2024. Concept study for a spatial video camera.",
    links: [{ label: "Behance project", url: "https://www.behance.net/gallery/205512111/VISOO" }],
  },
  {
    id: "eufy-c15",
    title: "eufy C15",
    category: "Autonomous lawn mower",
    year: "2025",
    cover: "/projects/c15/c15-02.webp",
    intro: "A quieter, lower expression of an intelligent garden tool.",
    context: "C15 was developed for smaller residential lawns and entry-level users. It needed to belong to the eufy family while finding a distinct stance among outdoor products that often borrow aggressive automotive cues.",
    intent: "Build a recognizably intelligent and reliable product around a new chassis, front sensing area and home-friendly form language.",
    role: "Industrial design, form development, CMF and visualization.",
    process: [
      "Mapped directions from friendly technology to rugged function and compared competing mower silhouettes.",
      "Explored automotive, tool-led and softer domestic sketches before resolving the lower body posture.",
      "Refined proportions, front sensing zone and material breaks, then evaluated scale and CMF with prototype imagery.",
    ],
    decisions: [
      "A low body and dark chassis establish stability near the lawn.",
      "A light upper surface and rounded edges maintain a domestic character.",
      "The forward sensing area and restrained red controls give function a clear position.",
    ],
    outcome: "A C15 proposal with a lower, more stable identity inside the eufy product family.",
    gallery: [
      "/projects/eufy-11-01.png",
      "/projects/eufy-11-06.png",
      "/projects/eufy-11-14.png",
      "/projects/eufy-11-09.png",
      "/projects/eufy-11-10.png",
      "/projects/eufy-11-11.png",
      "/projects/eufy-11-12.png",
      "/projects/eufy-11-02.png",
      "/projects/eufy-11-03.png",
      "/projects/eufy-11-05.png",
      "/projects/eufy-11-07.png",
      "/projects/eufy-11-08.png",
      "/projects/eufy-11-04.png",
      "/projects/eufy-11-13.png",
    ],
    video: "/projects/c15/c15-opening.mp4",
    links: [
      { label: "Project source", url: "https://mp.weixin.qq.com/s/vfh-LTeXBcxjcMOhd84hPg" },
      { label: "Official product & supporting media / eufy", labelZh: "官方产品与辅助素材 / eufy", url: "https://www.eufy.com/eu-en/eufy-c15-robotic-lawn-mower" },
    ],
  },
  {
    id: "navos-fx20",
    title: "NAVOS FX20",
    category: "PXN flight simulation controls",
    year: "",
    cover: "/projects/navos-fx20/product-still.webp",
    cardImage: "/projects/node/node-hero.webp",
    caseHero: "/projects/node/node-hero.webp",
    cardVideo: false,
    intro: "A flight simulation joystick and throttle set by PXN.",
    gallery: [],
    video: "/projects/navos-fx20/navos-fx20-launch.mp4",
  },
  {
    id: "moca",
    title: "DAISCH MOCA",
    category: "Motion capture system",
    year: "2026",
    cover: "/projects/moca/moca-home-cover.png",
    cardImage: mocaSuitRender,
    cardVideo: false,
    cardCoverFit: "cover",
    cardCoverPosition: "50% 45%",
    caseHero: "/projects/moca/moca-01.webp",
    caseSubtitle: "Motion Capture Suit & IMU Sensor System",
    intro: "Sensor modules, wearable attachments and charging, designed as one portable system.",
    context: "Conventional optical motion capture depends on fixed environments, markers and calibration. Creative and training work benefits from a system that can move with the user.",
    intent: "Make deployment, body-point recognition, recovery and charging legible as one workflow.",
    role: "Industrial design, system logic, CMF and visualization.",
    process: [
      "Organized the relation between body positions, sensor nodes, receiver and charging case.",
      "Unified the form language of seventeen modules and their dedicated storage positions.",
      "Mapped the sequence from opening the case to wearing, recognition, capture and return.",
    ],
    decisions: [
      "Rounded-square modules are consistent across body positions.",
      "Diagonal texture supports grip and tactile orientation; subtle light communicates status.",
      "The case doubles as charger, inventory and transport system.",
    ],
    outcome: "A portable full-body capture proposal whose hardware, storage and use sequence are designed together.",
    gallery: [
      "/projects/moca/moca-02.webp",
      "/projects/moca/moca-12.webp",
      "/projects/moca/moca-08.webp",
      "/projects/moca/moca-03.webp",
      "/projects/moca/moca-04.webp",
      "/projects/moca/moca-05.webp",
      "/projects/moca/moca-10.webp",
      "/projects/moca/moca-11.jpg",
      "/projects/moca/moca-06.webp",
      "/projects/moca/moca-09.jpg",
      "/projects/moca/moca-07.jpg",
      "/projects/moca/field-sensor-attachment.webp",
      "/projects/moca/application-dance.webp",
    ],
    video: "/projects/moca/moca-suosi-home.mp4",
    links: [
      { label: "Demonstration footage / Shangguan News", labelZh: "演示素材 / 上观新闻", url: "https://www.jfdaily.com/sgh/detail?id=4045762" },
      { label: "MOCA official product context", labelZh: "MOCA 官方产品背景", url: "https://moca.daisch.com/product/" },
      { label: "Project presentation · SUOSI / Behance", labelZh: "项目呈现 · SUOSI / Behance", url: "https://www.behance.net/gallery/256908695/DAISCH-Motion-Capture-Suit-IMU-Sensor-System" }
    ],
  },
  {
    id: "qinliy",
    title: "Qinliy",
    category: "Cat water fountain",
    year: "2023",
    cover: "/projects/qinliy/qinliy-01.webp",
    intro: "A small domestic object, shaped around water and care.",
    context: "The study asks how a pet fountain might sit comfortably beside furniture while keeping water behavior and daily maintenance understandable.",
    intent: "Balance the pet's drinking experience with refilling, disassembly and cleaning rituals.",
    role: "Industrial design, pet product design and product visualization.",
    decisions: [
      "A softened basin form reduces the visual weight of the appliance.",
      "A visible flow cue makes water movement easier to read.",
      "The compact structure considers ordinary refill and cleaning actions.",
    ],
    outcome: "A cat fountain design study expressed through form, water flow and everyday maintenance.",
    gallery: [
      "/projects/qinliy/qinliy-02.webp",
      "/projects/qinliy/qinliy-03.webp",
      "/projects/qinliy/qinliy-04.webp",
      "/projects/qinliy/qinliy-05.webp",
      "/projects/qinliy/qinliy-06.webp",
      "/projects/qinliy/qinliy-07.webp",
      "/projects/qinliy/qinliy-08.webp",
    ],
    video: "/projects/qinliy/qinliy-video.mp4",
    links: [{ label: "Behance project", url: "https://www.behance.net/gallery/210865109/Qinliy-Cat-Water-Fountain" }],
  },
  {
    id: "origo",
    title: "iGame Origo",
    category: "Performance laptop · COLORFUL Laptop",
    year: "2025",
    cover: "/projects/origo/colorful-laptop-01.webp",
    intro: "Performance expressed with restraint and structural precision.",
    context: "AI creation and mobile workstation use occupy a space between conventional business and gaming laptops. Users need power in a machine that can also belong in a meeting or studio.",
    intent: "Translate the idea of Origin into a professional product identity without relying on overt gaming codes.",
    role: "Industrial design, concept translation, form and hardware detailing.",
    process: [
      "Explored convergence and flow as relationships rather than literal black-hole imagery.",
      "Developed an identifying arc across the body and studied the A cover, keyboard, hinge and side volumes.",
      "Organized vents, ports, metal surfaces and a restrained blue light accent into one rear architecture.",
    ],
    decisions: [
      "The continuous arc carries the concept into the exterior form.",
      "Hinge and cooling features form a deliberate horizontal band.",
      "Cool metal and matte black give precision without excess ornament.",
    ],
    outcome: "A high-performance laptop concept with a quieter, more professional sense of power.",
    gallery: ["/projects/origo/colorful-laptop-01.webp"],
    video: "/projects/origo/colorful-laptop-video.mp4",
  },
  {
    id: "mova-fresh-20",
    title: "MOVA Fresh 20 Series",
    category: "Vision AI + NEO · Electric toothbrush",
    year: "2025",
    cover: "/projects/mova-vision.webp",
    intro: "A Fresh 20 series language extended across Vision AI and NEO electric toothbrushes.",
    context: "The two Behance projects describe a shared outline and a coordinated family language, with different ways of making oral-care feedback visible.",
    intent: "Vision AI uses a curved screen and AI plaque detection; NEO translates the front circular screen feature into light display and physical buttons.",
    sections: [
      { title: "Vision AI", body: "A 3D curved screen texture reinforces the technological character. AI recognition supports a closed oral-health loop from cleaning to testing, with UI tuned to offset the convex mirror effect." },
      { title: "NEO", body: "Continuing the Vision outline, the front circular screen feature becomes a light display and physical buttons. Four light segments communicate cleanliness across the four zones of the mouth, using a three-material injection-molding process for integrated molding." },
      { title: "Shared language", body: "Both versions use a coordinated family approach while giving feedback a different physical expression." },
    ],
    credits: "Project Credits / Team: Design Manager Zaza (ID/CMF/UI); MOVA DESIGN (Chen Chuchu); SUOSI DESIGN (Pan Baiyuan / Yuan Jianshen for Vision AI; Yuan Yongcong / Xiao Jiaxin for NEO); MOVA Overseas Rendering Team.",
    gallery: [
      "/projects/mova-01-neo-toothbrush.png",
      "/projects/mova-02-vision-ai-function.png",
      "/projects/mova-03-vision-ai-detail.png",
      "/projects/mova-04-vision-ai-packaging.png",
      "/projects/mova-05-neo-handheld.png",
      "/projects/mova-06-neo-packaging.png",
      "/projects/mova-07-usage.png",
      "/projects/mova-08-portrait.png",
      "/projects/mova-09-travel-kit.png",
    ],
    links: [
      { label: "Fresh 20 Vision AI", url: "https://www.behance.net/gallery/232499573/MOVA-Fresh-20-Vision-AI-Electric-Toothbrush" },
      { label: "Fresh 20 NEO", url: "https://www.behance.net/gallery/233382627/MOVA-Fresh-20-NEO-Electric-Toothbrush" },
    ],
    sources: [
      { url: "https://www.behance.net/gallery/232499573/MOVA-Fresh-20-Vision-AI-Electric-Toothbrush", title: "MOVA Fresh 20 Vision AI Electric Toothbrush", publishedDate: "2025-08-14", sourceType: "Behance", usageRole: "Vision AI copy, credits and reference media", notes: "Official Behance project; published August 14, 2025." },
      { url: "https://www.behance.net/gallery/233382627/MOVA-Fresh-20-NEO-Electric-Toothbrush", title: "MOVA Fresh 20 NEO Electric Toothbrush", publishedDate: "2025-08-27", sourceType: "Behance", usageRole: "NEO copy, credits and reference media", notes: "Official Behance project; published August 27, 2025." },
    ],
  },
  {
    id: "hyperpet",
    title: "HyperPet",
    category: "Smart cat litter box",
    year: "2024",
    cover: "/projects/hyperpet.webp",
    caseHero: "/projects/hyperpet/hyperpet-01.webp",
    intro: "A connected care object for the home and its animals.",
    context: "The published project describes a cat litter box with gravity, infrared and deodorization sensing, designed to ease use for cats and make care clearer for owners.",
    decisions: [
      "A forward-tilted opening supports entry, exit and observation.",
      "Front and rear infrared sensors detect use; a removable inner bowl supports cleaning.",
      "A side touch screen and metallic pivot give the product an identifiable technical character.",
    ],
    gallery: [
      "/projects/hyperpet/hyperpet-04.webp",
      "/projects/hyperpet/hyperpet-07.webp",
      "/projects/hyperpet/hyperpet-03.webp",
      "/projects/hyperpet/hyperpet-02.webp",
      "/projects/hyperpet/hyperpet-05.webp",
      "/projects/hyperpet/hyperpet-06.webp",
      "/projects/hyperpet/hyperpet-08.webp",
      "/projects/hyperpet/hyperpet-09.webp",
    ],
    links: [{ label: "Behance project", url: "https://www.behance.net/gallery/228766415/HyperPet-Cat-Litter-Box" }],
  },
  {
    id: "carebene",
    title: "Carebene",
    category: "Folding rollator",
    year: "",
    cover: carebeneRoot + "hero.webp",
    coverPosition: "50% 52%",
    intro: "A folding rollator for everyday mobility and storage.",
    gallery: carebeneSections.flatMap(section => section.images.map(([file]) => carebeneRoot + file + ".webp")),
  },
];
