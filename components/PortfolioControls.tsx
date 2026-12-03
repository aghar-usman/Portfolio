"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import ScrambleText from "./ui/motion-scramble-text";
import s from "./PortfolioEdition.module.css";

const navigation = [
  ["#projects", "Work"],
  ["#process", "Process"],
  ["#skills", "Stack"],
  ["#experience", "Experience"],
  ["#education", "Education"],
  ["#contact", "Contact"],
] as const;

const layers = [
  { title: "Interface", caption: "React and Next.js for what people see and use." },
  { title: "API", caption: "Python and Flask for the logic behind each request." },
  { title: "Data", caption: "SQL and PostgreSQL for the records that power the response." },
];

export function PortfolioHeader() {
  const [mode, setMode] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuGroup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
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
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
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
      <a className={s.mark} href="#about" aria-label="AUKT home">AUKT<span>.</span></a>
      <nav className={s.navigation} aria-label="Main navigation">
        {navigation.map(([href, label]) => <a key={href} href={href}><ScrambleText>{label}</ScrambleText></a>)}
      </nav>
      <div className={s.utilities}>
        <button className={s.theme} type="button" onClick={toggleTheme} aria-label={mode === "night" ? "Switch to light theme" : mode === "light" ? "Switch to dark theme" : "Switch color theme"}>
          <Moon size={19} aria-hidden="true" /><Sun size={19} aria-hidden="true" />
        </button>
        <div className={s.menuGroup} ref={menuGroup} data-open={menuOpen}>
          <button className={s.menuToggle} ref={trigger} type="button" aria-controls="aukt-navigation"
            aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
            {menuOpen ? "Close" : "Menu"}
            <span className={s.menuIcon} aria-hidden="true"><Menu size={18} /><X size={18} /></span>
          </button>
          <div id="aukt-navigation" className={s.navReveal} inert={!menuOpen} data-lenis-prevent>
            <div className={s.navClip}>
              <nav aria-label="Mobile navigation">
                {navigation.map(([href, label], index) => <a key={href} href={href}
                  onClick={() => { setMenuOpen(false); trigger.current?.focus({ preventScroll: true }); }}>
                  <small aria-hidden="true">0{index + 1}</small><ScrambleText key={String(menuOpen)} reveal={menuOpen}>{label}</ScrambleText><ArrowUpRight size={16} aria-hidden="true" />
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
  return <div className={s.layerExplorer}>
    <div className={s.layerButtons} role="group" aria-label="Explore my stack">
      {layers.map((layer, index) => <button key={layer.title} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>{layer.title}</button>)}
    </div>
    <p aria-live="polite">{layers[active].caption}</p>
  </div>;
}
