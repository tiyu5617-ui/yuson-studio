"use client";

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import type { Language } from '@/lib/project-translations';
import { AvatarModel } from '@/components/avatar-model';
import './about-page.css';
import { identityCopy, siteText } from '@/lib/site-content';
import { aboutPortrait, workLocation } from '@/lib/site-profile';

type AboutPageProps = { language: Language; navigate: (path: string) => void };

export const aboutCopy = {
    en: {
        biography: `I’m an industrial designer working in Shenzhen. I studied product design at Huizhou University and worked as an industrial designer at Zero Gravity Industrial Design, Shejizou Industrial Design and SUOSI.

I’ve worked on smart hardware, consumer electronics, robotics and everyday products. I like taking on different design problems and learning about the technology behind each product, what people need from it and how it’s made.

I enjoy taking an idea from concept to a physical object. I pay attention to form, materials, manufacturing and what it feels like to use a product. I want the things I design to look right and hold up in everyday use.

Outside work, I like photography, film and science fiction, and I tend to notice the objects and details of daily life. Those interests sometimes find their way into my design work. There’s still a lot I want to try and a lot to learn.`,
        featureCaption: 'Design, photography, film, and the little things in life.',
        contact: 'Contact',
    },
    zh: {
        biography: `我是一名目前在深圳工作的工业设计师，毕业于惠州学院产品设计专业，曾在 Zero Gravity Industrial Design、Shejizou Industrial Design 与 SUOSI 从事工业设计工作。

过去的设计经历涉及智能硬件、消费电子、机器人及日常生活用品等不同领域。相比于局限在某一种产品类型，我更喜欢接触不同的设计问题，了解产品背后的技术、使用需求与制造方式。

我享受从想法到实物的过程，也关注设计中的造型、材料、工艺和使用体验。希望自己做的产品不仅在视觉上成立，也能够经得起实际使用。

工作之外，我喜欢摄影、电影和科幻，也习惯观察生活中的物件与细节。这些兴趣有时也会成为设计中的灵感来源。还有很多想尝试的事情，也还有很多值得学习的东西。`,
        featureCaption: '设计、摄影、电影，以及生活中的小事',
        contact: '联系',
    },
} as const;

function AboutReveal({ children }: { children: ReactNode }) {
    return <span className="about-reveal"><span>{children}</span></span>;
}

export function AboutPage({ language, navigate }: AboutPageProps) {
    const [showAvatar, setShowAvatar] = useState(false);
    const switchLabel = showAvatar
        ? (language === 'en' ? 'View portrait' : '查看黑白肖像')
        : (language === 'en' ? 'View 3D avatar' : '查看 3D 头像');
    const content = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const targets = content.current?.querySelectorAll<HTMLElement>('[data-about-reveal]');
        if (!targets || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                (entry.target as HTMLElement).dataset.revealed = 'true';
                observer.unobserve(entry.target);
            }
        }, { threshold: .15 });
        targets.forEach(target => observer.observe(target));
        return () => observer.disconnect();
    }, []);
    const t = aboutCopy[language];
    const identity = identityCopy[language];
    const name = siteText(language, 'home.name', identity.name);
    const role = siteText(language, 'home.role', identity.role);
    const biography = siteText(language, 'about.biography', t.biography).trim().split(/\r?\n(?:[ \t]*\r?\n)+/).filter(Boolean);
    const follow = (path: string) => (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(path);
    };
    return <main id="main" className="about-page" aria-labelledby="about-title">
        <div className="about-panel" ref={content}>
            <div className="about-identity" data-about-reveal>
                <h1 id="about-title" tabIndex={-1}><AboutReveal>{name}</AboutReveal></h1>
                <p><AboutReveal>{role}</AboutReveal></p>
                <p><AboutReveal>{workLocation[language]}</AboutReveal></p>
            </div>
            <figure className="about-visual">
                <div id="about-visual-media" className="about-visual-media">
                    {showAvatar ? <AvatarModel language={language}/> : (
                        <img className="about-visual-portrait" src="/yuson-about-portrait.png" width={1356} height={2048} alt={language === 'en' ? 'Black-and-white portrait of YUSON' : '永聪的黑白肖像'}/>
                    )}
                </div>
                <figcaption>
                    <span>{language === 'en' ? 'YUSON' : '永聪 / YUSON'}</span>
                    <button className="about-visual-toggle" type="button" aria-controls="about-visual-media" onClick={() => setShowAvatar(current => !current)}>
                        {switchLabel}
                    </button>
                </figcaption>
            </figure>
            <div className="about-introduction" data-about-reveal>
                {biography.map((paragraph, index) => <p key={index}><AboutReveal>{paragraph}</AboutReveal></p>)}
                <footer className="about-actions">
                    <a className="about-link" href="/" onClick={follow('/')}>{language === 'en' ? 'Explore my projects' : '浏览作品'} <ArrowRight aria-hidden="true"/></a>
                    <a className="about-link" href="/contact" onClick={follow('/contact')}>{t.contact} <ArrowUpRight aria-hidden="true"/></a>
                </footer>
            </div>
        </div>
        <figure className="about-feature">
            <img {...aboutPortrait} alt={language === 'en' ? 'YUSON holding a camera' : '永聪手持相机的彩色肖像'}/>
            <figcaption className="about-feature-caption">{t.featureCaption}</figcaption>
        </figure>
    </main>;
}
