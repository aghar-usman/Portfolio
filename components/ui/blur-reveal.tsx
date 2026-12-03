import type { ReactNode } from "react";
import s from "./blur-reveal.module.css";

export function BlurReveal({ as: Tag = "h2", children, className, id }: {
  as?: "h2" | "h3" | "p";
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return <Tag id={id} className={[s.reveal, className].filter(Boolean).join(" ")}>{children}</Tag>;
}
