import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./portfolio-theme.css";
import "./design-tokens.css";

const title = "Aghar Usman K T | Full-stack developer";
const description = "React interfaces, Python APIs, and SQL that answers back. Explore Aghar Usman's work, experience, and projects.";
export const metadata: Metadata = {
  metadataBase: new URL("https://aghar-portfolio.vercel.app"), title, description,
  openGraph: { title, description, type: "website", images: ["/share.svg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/share.svg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ECEEE5" }, { media: "(prefers-color-scheme: dark)", color: "#171E1A" }] };
const themeBoot = `try{document.documentElement.dataset.theme=localStorage.getItem('portfolio-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'light');delete document.documentElement.dataset.reduceMotion}catch{}`;

const openerCriticalCss = `@media(prefers-reduced-motion:no-preference){html[data-opener-pending]::after{content:"";position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:radial-gradient(circle,#234e3c 2px,transparent 3px) center / 12px 12px no-repeat #eceee5}html[data-theme=night][data-opener-pending]::after{background:radial-gradient(circle,#b6db9a 2px,transparent 3px) center / 12px 12px no-repeat #171e1a}}`;
const openerBoot = `try{if(location.pathname==='/'&&(!location.hash||location.hash==='#about')&&!document.hidden&&matchMedia('(prefers-reduced-motion: no-preference)').matches&&!sessionStorage.getItem('aukt-swarm-intro')){const root=document.documentElement;root.dataset.openerPending='';setTimeout(()=>delete root.dataset.openerPending,4000)}}catch{}`;
// Grammarly can add attributes to body before hydration. Suppress only this element's attribute mismatch.
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en" data-type="service" suppressHydrationWarning><head><style dangerouslySetInnerHTML={{ __html: openerCriticalCss }} /><meta name="page-type" content="service" /><meta name="site-kind" content="other" /><script dangerouslySetInnerHTML={{ __html: themeBoot }} /><script dangerouslySetInnerHTML={{ __html: openerBoot }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: "Aghar Usman K T", jobTitle: "Full-stack developer", url: "https://aghar-portfolio.vercel.app", sameAs: ["https://github.com/aghar-usman", "https://linkedin.com/in/aghar-usmankt"] }) }} /></head><body suppressHydrationWarning>{children}</body></html>;
}
