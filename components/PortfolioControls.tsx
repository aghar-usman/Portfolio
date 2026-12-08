"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Braces, Database, FlaskConical, GitBranch, GraduationCap, Grid2X2, Layers3, Mail, Moon, PanelsTopLeft, Server, Sun, X } from "lucide-react";
import { animate, spring } from "animejs";
import { RandomLetterSwap } from "./ui/random-letter-swap";
import s from "./PortfolioEdition.module.css";

const navigation = [
  ["#projects", "Work", PanelsTopLeft],
  ["#process", "Process", GitBranch],
  ["#skills", "Stack", Layers3],
  ["#experience", "Experience", FlaskConical],
  ["#education", "Education", GraduationCap],
  ["#contact", "Contact", Mail],
] as const;

const layers = [
  { title: "Interface", icon: Braces, language: "React / Next.js", caption: "React and Next.js for what people see and use." },
  { title: "API", icon: Server, language: "Python / Flask", caption: "Python and Flask for the logic behind each request." },
  { title: "Data", icon: Database, language: "SQL / PostgreSQL", caption: "SQL and PostgreSQL for the records that power the response." },
];

export function PortfolioHeader() {
  const [mode, setMode] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#about");
  const menuGroup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("#main > section")].reverse();
    let frame = 0;
    function update() {
      frame = 0;
      const readingLine = Math.min(200, window.innerHeight * .28);
      const current = sections.find(section => section.getBoundingClientRect().top <= readingLine);
      const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
      setActiveSection(atBottom ? "#contact" : `#${current?.id ?? "about"}`);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuGroup.current?.contains(event.target)) setMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setMenuOpen(false);
      if (menuGroup.current?.contains(document.activeElement)) trigger.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 900px)");
    const closeOnWide = () => {
      if (!wide.matches) return;
      if (menuGroup.current?.contains(document.activeElement)) {
        const desktopNav = menuGroup.current.closest("header")?.querySelector("nav");
        const link = desktopNav?.querySelector<HTMLElement>('[aria-current="location"]') ??
          desktopNav?.querySelector<HTMLElement>("a");
        link?.focus({ preventScroll: true });
      }
      setMenuOpen(false);
    };
    wide.addEventListener("change", closeOnWide);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      wide.removeEventListener("change", closeOnWide);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "night" ? "light" : "night";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("portfolio-theme", next); } catch { /* Theme still works for this visit. */ }
    setMode(next);
  }

  return <header className={s.header}>
    <div className={s.headerInner}>
      <a className={s.mark} href="#about" aria-label="AUKT home" aria-current={activeSection === "#about" ? "location" : undefined}>
        <svg className={s.brandLockup} viewBox="0 0 410 90" aria-hidden="true" focusable="false">
          <g transform="translate(0 4) scale(.43)">
            <path fill="var(--brand-accent)" d="M128 0 256 54 128 108 0 54Z" />
            <path fill="currentColor" d="M0 73 128 127 256 73v22l-128 54L0 95Z" />
            <path fill="var(--brand-accent)" opacity=".65" d="M0 114 128 168 256 114v22l-128 54L0 136Z" />
          </g>
          <g transform="translate(125 11)" fill="currentColor">
            <path fillRule="evenodd" d="M21 0h18l23 67H46l-4-13H18l-4 13H0Zm1 42h16l-8-26Z" />
            <path d="M70 0h15v40c0 11 4 15 13 15s13-4 13-15V0h15v40c0 19-10 28-28 28s-28-9-28-28Z" />
            <path d="M141 0h15v26l24-26h19l-29 31 30 36h-19l-25-30v30h-15Z" />
            <path d="M207 0h58v14h-22v53h-15V14h-21Z" />
            <path fill="var(--brand-accent)" d="M270 52h15v15h-15Z" />
          </g>
        </svg>
      </a>
      <nav className={s.navigation} aria-label="Main navigation">
        {navigation.map(([href, label, Icon]) => <a key={href} href={href} aria-current={activeSection === href ? "location" : undefined}>
          <Icon size={15} aria-hidden="true" />{label}
        </a>)}
      </nav>
      <div className={s.utilities}>
        <button className={s.theme} type="button" onClick={toggleTheme} aria-label={mode === "night" ? "Switch to light theme" : mode === "light" ? "Switch to dark theme" : "Switch color theme"}>
          <Moon size={19} aria-hidden="true" /><Sun size={19} aria-hidden="true" />
        </button>
        <div className={s.menuGroup} ref={menuGroup} data-open={menuOpen}>
          <button className={s.menuToggle} ref={trigger} type="button" aria-controls="aukt-navigation"
            aria-expanded={menuOpen} aria-label={menuOpen ? "Close section index" : "Open section index"} onClick={() => setMenuOpen(open => !open)}>
            <span className={s.menuLabel}>
              <span aria-hidden="true">Index</span><span aria-hidden="true">Close</span>
            </span>
            <span className={s.menuIcon} aria-hidden="true"><Grid2X2 size={17} /><X size={18} /></span>
          </button>
          <div id="aukt-navigation" className={s.navReveal} inert={!menuOpen} data-lenis-prevent>
            <div className={s.navClip}>
              <nav aria-label="Main navigation">
                {navigation.map(([href, label, Icon], index) => <a key={href} href={href}
                  aria-current={activeSection === href ? "location" : undefined}
                  style={{ "--link-delay": (index * 32) + "ms" } as CSSProperties}
                  onClick={() => { setMenuOpen(false); trigger.current?.focus({ preventScroll: true }); }}>
                  <Icon size={20} aria-hidden="true" /><ArrowUpRight size={14} aria-hidden="true" />
                  <RandomLetterSwap label={label} reveal={menuOpen} />
                </a>)}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>;
}

export function LayerExplorer() {
  const [active, setActive] = useState(0);
  const plates = useRef<Array<HTMLDivElement | null>>([]);
  const selection = useRef<number | null>(null);

  useEffect(() => {
    if (selection.current === null) return;
    const plate = plates.current[active];
    if (!plate) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    const animation = animate(plate, {
      x: [0, 16, 0],
      y: [0, -7, 0],
      ease: spring({ duration: 500, bounce: 0.12 }),
    });
    const stop = () => { animation.revert(); };
    preference.addEventListener("change", stop, { once: true });
    return () => {
      preference.removeEventListener("change", stop);
      stop();
    };
  }, [active]);

  return <div className={s.layerExplorer}>
    <div className={s.layerScene} data-mobile-pixel-stage aria-hidden="true">
      {layers.map(({ title, icon: Icon, language }, index) =>
        <div key={title} className={s.layerPlate} data-selected={active === index}
          ref={element => { plates.current[index] = element; }}>
          <div className={s.layerFace}>
            <Icon size={20} /><span>{language}</span>
          </div>
        </div>
      )}
    </div>
    <div className={s.layerButtons} role="group" aria-label="Explore my stack">
      {layers.map((layer, index) => <button key={layer.title} type="button" aria-pressed={index === active} onClick={() => {
        selection.current = index;
        setActive(index);
      }}>{layer.title}</button>)}
    </div>
    <p aria-live="polite">{layers[active].caption}</p>
  </div>;
}
