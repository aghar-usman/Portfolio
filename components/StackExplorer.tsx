"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Braces, Database, Layers3, Network, Terminal } from "lucide-react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { SiDocker, SiFastapi, SiFlask, SiGit, SiJavascript, SiLinux, SiMysql, SiNextdotjs, SiNumpy, SiPandas, SiPostgresql, SiPython, SiReact, SiTailwindcss, SiTypescript, SiVercel } from "react-icons/si";
import { RiOpenaiFill } from "react-icons/ri";
import { skillGroups } from "@/data";
import { Link001 } from "./ui/skiper-ui/skiper40";
import { BlurReveal } from "./ui/blur-reveal";
import s from "./StackExplorer.module.css";

const cards = [
  { name: "Interfaces", icon: Layers3, tools: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS"], description: "Build the screens, interactions, and states people use.", link: "See the project gallery", href: "#projects" },
  { name: "APIs", icon: Braces, tools: ["Python", "Flask", "FastAPI", "REST APIs"], description: "Connect the interface to business logic and return clear responses.", link: "Try an ERP request", href: "#erp-question" },
  { name: "Data", icon: Database, tools: ["SQL", "PostgreSQL", "MySQL", "Pandas", "NumPy"], description: "Query, validate, and transform the records behind the interface.", link: "Follow the data chapter", href: "#trace-data" },
  { name: "Tooling", icon: Terminal, tools: ["Git", "Docker", "Linux", "Codex", "Vercel"], description: "Keep a build reproducible from local development to deployment.", link: "Explore the projects", href: "#projects" },
] as const;

const tools = {
  React: { logo: SiReact, use: "Build reusable interface components and interactive states." },
  "Next.js": { logo: SiNextdotjs, use: "Structure and render portfolio pages, with optimized images." },
  TypeScript: { logo: SiTypescript, use: "Catch mismatches between components and the data they receive." },
  JavaScript: { logo: SiJavascript, use: "Handle interactions, browser events, and animation logic." },
  "Tailwind CSS": { logo: SiTailwindcss, use: "Build responsive layouts and apply consistent spacing." },
  Python: { logo: SiPython, use: "Write API logic and process records in data pipelines." },
  Flask: { logo: SiFlask, use: "Serve ERP endpoints and AgriLeaf’s prediction API." },
  FastAPI: { logo: SiFastapi, use: "Build typed Python endpoints with request validation." },
  "REST APIs": { logo: Network, use: "Send requests between the interface and the server." },
  SQL: { logo: Database, use: "Query records and return results to the interface." },
  PostgreSQL: { logo: SiPostgresql, use: "Store structured records and load them in batches." },
  MySQL: { logo: SiMysql, use: "Work with relational tables, queries, and joins." },
  Pandas: { logo: SiPandas, use: "Clean and transform tabular data." },
  NumPy: { logo: SiNumpy, use: "Process numeric data in arrays." },
  Git: { logo: SiGit, use: "Track changes and review the history of a project." },
  Docker: { logo: SiDocker, use: "Package an app and its runtime into a reproducible environment." },
  Linux: { logo: SiLinux, use: "Run development tools and work with the shell." },
  Codex: { logo: RiOpenaiFill, use: "Explore implementation ideas and check code changes." },
  Vercel: { logo: SiVercel, use: "Deploy the portfolio and SU·EN Studio from Git." },
} as const;

const defaultTools = ["React", "Flask", "PostgreSQL", "Docker"] as const;

const vertices = [
  [0, -1, 0],
  ...[0, 1].flatMap(ring => Array.from({ length: 5 }, (_, index) => {
    const angle = (index + ring * .5) * Math.PI * 2 / 5;
    return [Math.cos(angle) * .894, ring === 0 ? -.447 : .447, Math.sin(angle) * .894];
  })),
  [0, 1, 0],
];
const edges = vertices.flatMap((point, index) => vertices.flatMap((other, next) =>
  next > index && Math.hypot(point[0] - other[0], point[1] - other[1], point[2] - other[2]) < 1.1 ? [[index, next]] : []
));

function Wireframe({ angle, active }: { angle: number; active: number }) {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const points = vertices.map(([x, y, z]) => {
    const depth = -x * sine + z * cosine;
    return { x: 160 + (x * cosine + z * sine) * 111, y: 146 + (y * .94 + depth * .33) * 111, depth };
  });
  const highlight = [0, 1 + active, 2 + active].map(index => points[index]);
  return <svg viewBox="0 0 320 292" aria-hidden="true" className={s.wireframe}>
    <circle cx="160" cy="146" r="130" className={s.outerRing} />
    <polygon points={highlight.map(point => `${point.x},${point.y}`).join(" ")} className={s.facet} />
    {edges.map(([from, to]) => <line key={`${from}-${to}`} x1={points[from].x} x2={points[to].x} y1={points[from].y} y2={points[to].y}
      opacity={points[from].depth + points[to].depth > 0 ? .95 : .3} />)}
    {points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r={point.depth > 0 ? 3.75 : 2.5}
      opacity={point.depth > 0 ? 1 : .45} />)}
  </svg>;
}

export default function StackExplorer() {
  const [active, setActive] = useState(0);
  const [tool, setTool] = useState<keyof typeof tools>("React");
  const [angle, setAngle] = useState(.33);
  const rotation = useSpring(.33, { stiffness: 130, damping: 23 });
  const reduce = useReducedMotion();
  const target = useRef(.33);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const card = cards[active];
  const Icon = card.icon;
  const ToolLogo = tools[tool].logo;
  useMotionValueEvent(rotation, "change", setAngle);

  function select(index: number, turns = index - active) {
    const category = (index + cards.length) % cards.length;
    if (category === active) return;
    setActive(category);
    setTool(defaultTools[category]);
    target.current += turns * Math.PI / 2;
    if (reduce) rotation.jump(target.current);
    else rotation.set(target.current);
  }

  return <section id="skills" className={s.section} aria-labelledby="stack-heading">
    <div className={s.shell}>
      <header className={s.heading}>
        <BlurReveal id="stack-heading">Stack in practice.</BlurReveal>
        <BlurReveal as="p" stagger={16}>Explore the tools I use to take an idea from interface to deployment.</BlurReveal>
      </header>
      <div className={s.layout}>
        <div className={s.navigator}>
          <div className={s.globe} onPointerDown={event => {
            if (event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }} onPointerMove={event => {
            const start = drag.current;
            if (start?.id !== event.pointerId || reduce) return;
            const horizontal = event.clientX - start.x;
            const vertical = event.clientY - start.y;
            if (event.pointerType === "touch" && Math.abs(horizontal) < Math.max(8, Math.abs(vertical) * 1.35)) return;
            rotation.jump(target.current - horizontal * .012);
          }} onPointerCancel={() => {
            drag.current = null;
            rotation.jump(target.current);
          }} onPointerUp={event => {
            const start = drag.current;
            drag.current = null;
            if (start?.id !== event.pointerId) return;
            const horizontal = event.clientX - start.x;
            if (Math.abs(horizontal) >= 44 && Math.abs(horizontal) > Math.abs(event.clientY - start.y)) {
              const direction = horizontal < 0 ? 1 : -1;
              select(active + direction, direction);
            } else if (reduce) rotation.jump(target.current);
            else rotation.set(target.current);
          }}>
            <span className={s.globeLabel}>Drag to browse</span>
            <div className={s.wireframeStage}>
              <Wireframe angle={angle} active={active} />
              <div className={s.toolBadge} aria-hidden="true"><ToolLogo /><span>{tool}</span></div>
            </div>
          </div>
          <div className={s.categories} role="group" aria-label="Stack categories">
            {cards.map(({ name }, index) => <button type="button" key={name} aria-pressed={index === active}
              onClick={() => select(index)}>{name}</button>)}
          </div>
        </div>
        <div className={s.viewer}>
          <div className={s.controls}>
            <button type="button" onClick={() => select(active - 1, -1)} aria-label="Previous skill category"><ArrowLeft size={19} aria-hidden="true" /></button>
            <span aria-hidden="true">0{active + 1} / 0{cards.length}</span>
            <button type="button" onClick={() => select(active + 1, 1)} aria-label="Next skill category"><ArrowRight size={19} aria-hidden="true" /></button>
          </div>
          <p role="status" className="sr-only">{card.name}, category {active + 1} of {cards.length}</p>
          <article key={card.name} className={s.card} aria-labelledby="active-skill-title">
            <Icon className={s.cardIcon} aria-hidden="true" strokeWidth={1} />
            <h3 id="active-skill-title">{card.name}</h3>
            <p>{card.description}</p>
            <ul className={s.toolPicker} aria-label="Explore tools in this category">{card.tools.map(name => {
              const Logo = tools[name].logo;
              return <li key={name}><button type="button" aria-pressed={tool === name} onClick={() => setTool(name)}><Logo size={14} aria-hidden="true" />{name}</button></li>;
            })}</ul>
            <p className={s.toolNote} aria-live="polite"><strong>{tool}</strong> · {tools[tool].use}</p>
            <Link001 href={card.href}>{card.link}</Link001>
          </article>
        </div>
      </div>
      <details className={s.inventory}>
        <summary>View the full stack</summary>
        <div className={s.groups}>
          {skillGroups.map(group => <div key={group.label}><h3>{group.label}</h3>
            <ul>{[...group.items, ...(group.label === "Tools & cloud" ? ["Codex"] : [])].map(tool => <li key={tool}>{tool}</li>)}</ul>
          </div>)}
        </div>
      </details>
    </div>
  </section>;
}
