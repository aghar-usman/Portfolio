"use client";

import { useEffect, useRef, useState } from "react";
import ProcessSignal from "./ProcessSignal";
import { Link001 } from "./ui/skiper-ui/skiper40";
import s from "./BuildProcess.module.css";

const steps = [
  { id: "shape-interface", name: "Shape the interface", layer: "Interface", detail: "I start with the task someone needs to finish. Then I build the screens, loading states, and feedback that make the path clear.", example: "Explore selected work", href: "#projects", technology: "React · Next.js" },
  { id: "connect-api", name: "Connect the API", layer: "API", detail: "I turn that action into a request. Validation, predictable responses, and clear errors help the interface handle successful and failed requests.", example: "Explore the ERP request demo", href: "#experience", technology: "Python · Flask" },
  { id: "trace-data", name: "Trace the data", layer: "Data", detail: "I follow the request down to the records and back. In the ERP assistant, that meant checking read-only queries and loading records in batches.", example: "Follow a sample query", href: "#erp-question", technology: "SQL · PostgreSQL" },
];

export default function BuildProcess() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    if (!items.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const readingLine = window.innerHeight * .39;
      const current = items.findIndex(item => {
        const bounds = item.getBoundingClientRect();
        return bounds.top <= readingLine && bounds.bottom > readingLine;
      });
      if (current !== -1) setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <section className={s.process} id="process" aria-labelledby="process-title">
    <div className={s.shell}>
      <header className={s.heading}>
        <h2 id="process-title">How I build.</h2>
        <p>A request starts in the interface, runs through an API, and comes back with an answer.</p>
      </header>
      <div className={s.body}>
        <div className={s.sticky}>
          <div className={s.diagram} aria-hidden="true">
            <div className={s.dial}>
              {steps.map(({ layer }, index) => <span key={layer} data-active={index === active}><i />0{index + 1}</span>)}
            </div>
            <ProcessSignal className={s.signal} active={active} />
            <span className={s.counter}>0{active + 1} / 0{steps.length}</span>
          </div>
          <nav className={s.chapterNav} aria-label="Build walkthrough">
            {steps.map(({ id, layer }, index) => <a key={id} href={`#${id}`} aria-current={active === index ? "step" : undefined}>{layer}</a>)}
          </nav>
        </div>
        <ol className={s.steps} ref={list}>
          {steps.map(({ id, name, detail, technology, href, example }, index) => <li key={id} id={id}>
            <article>
              <p className={s.meta}><b aria-hidden="true">0{index + 1}</b>{technology}</p>
              <h3>{name}.</h3>
              <p>{detail}</p>
              <Link001 href={href}>{example}</Link001>
            </article>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}
