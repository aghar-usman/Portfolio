"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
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
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, []);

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
        {navigation.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className={s.utilities}>
        <button className={s.theme} type="button" onClick={toggleTheme} aria-label={mode === "night" ? "Switch to light theme" : mode === "light" ? "Switch to dark theme" : "Switch color theme"}>
          <Moon size={19} aria-hidden="true" /><Sun size={19} aria-hidden="true" />
        </button>
        <details className={s.menu} ref={menu}>
          <summary ref={trigger}>Menu</summary>
          <nav aria-label="Mobile navigation">
            {navigation.map(([href, label]) => <a key={href} href={href} onClick={() => { if (menu.current) menu.current.open = false; }}>{label}<ArrowUpRight size={16} aria-hidden="true" /></a>)}
          </nav>
        </details>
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
