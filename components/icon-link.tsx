"use client";
import type { LucideIcon } from 'lucide-react';
import './icon-link.css';

type Props = {
  href: string;
  label: string;
  icon: LucideIcon;
  navigate?: (path: string) => void;
  className?: string;
};

/** Real links keep browser history, modifier-click and keyboard behavior. */
export function IconLink({ href, label, icon: Icon, navigate, className = '' }: Props) {
  const external = /^https?:/.test(href);
  const alignTooltip = (node: HTMLAnchorElement) => {
    const box = node.getBoundingClientRect();
    node.dataset.tooltipAlign = box.left < 160 ? 'start' : box.right > window.innerWidth - 160 ? 'end' : 'center';
  };
  return <a href={href} className={`identity-icon navigation-icon ${className}`} aria-label={label} onMouseEnter={event => alignTooltip(event.currentTarget)} onFocus={event => alignTooltip(event.currentTarget)} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} onClick={navigate ? event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); navigate(href);
  } : undefined}>
    <Icon aria-hidden="true"/><span className="icon-tooltip">{label}</span>
  </a>;
}
