"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/data";
import s from "./PortfolioEdition.module.css";

export default function SelectedWork() {
  const [active, setActive] = useState(0);
  const project = projects[active];

  function step(direction: number) {
    setActive(index => (index + direction + projects.length) % projects.length);
  }

  return <section id="projects" className={s.work} aria-labelledby="edition-work">
    <div className={s.shell}>
      <div className={s.workHead}>
        <div><p className={s.byline}>Project index</p><h2 id="edition-work">Selected <em>work.</em></h2></div>
        <div className={s.projectControls}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous project"><ArrowLeft size={20} aria-hidden="true" /></button>
          <span aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
          <button type="button" onClick={() => step(1)} aria-label="Next project"><ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </div>
      <ul className={s.projectIndex} aria-label="Select a project">
        {projects.map((item, index) => <li key={item.name}><button type="button" aria-pressed={index === active} onClick={() => setActive(index)}><span aria-hidden="true">0{index + 1}</span>{item.name}</button></li>)}
      </ul>
      <p className="sr-only" role="status">{project.name}, project {active + 1} of {projects.length}</p>
      <article key={project.name} className={s.project} aria-labelledby="current-project">
        <div className={s.projectMedia} data-project={active}>
          {active === 0 ? <Image src="/suen-studio-preview.jpg" alt="SU·EN Studio architecture portfolio homepage" fill sizes="(max-width: 760px) 100vw, 55vw" /> :
            project.currentPage ? <Image src="/portfolio-landing.webp" alt="AUKT landing page with a full-width green pixel field and the From interface to database headline" fill sizes="(max-width: 760px) 100vw, 55vw" /> :
            <div className={s.projectArtwork} aria-hidden="true">
              <span>AgriLeaf</span>
              <small>Plant health / Soil readings</small>
            </div>}
        </div>
        <div className={s.projectCopy}>
          <p className={s.byline}>{project.period}</p>
          <h3 id="current-project">{project.name}</h3>
          <p>{project.tagline}</p>
          <ul className={s.tech}>{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
          <details className={s.projectDetails}><summary>How I built it</summary><ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul></details>
          <div className={s.actions}>
            {project.live && !project.currentPage && <a className={s.primary} href={project.live} target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={16} aria-hidden="true" /></a>}
            {project.github && <a className={s.textLink} href={project.github} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
        </div>
      </article>
    </div>
  </section>;
}
