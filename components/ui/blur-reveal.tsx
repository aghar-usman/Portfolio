import type { CSSProperties, ReactNode } from "react";
import s from "./blur-reveal.module.css";

export function BlurReveal({ as: Tag = "h2", children, className, id, stagger = 0 }: {
  as?: "h2" | "h3" | "p";
  children: ReactNode;
  className?: string;
  id?: string;
  stagger?: number;
}) {
  return <Tag id={id} style={{ "--reveal-offset": stagger + "%" } as CSSProperties} className={[s.reveal, className].filter(Boolean).join(" ")}>{children}</Tag>;
}
