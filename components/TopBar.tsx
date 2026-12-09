"use client";

import { motion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  ["Home", "/"],
  ["Research", "/research/"],
  ["Systems", "/systems/"],
  ["Work", "/work/"],
  ["Skills", "/skills/"],
];

export default function TopBar() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, "")));

  return (
    <nav className="fixed inset-x-0 top-0 z-40 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-10 py-3 text-sm">
        <Link href="/" className="font-display text-lg font-bold text-night-text no-underline">
          Jingyuan Hou
        </Link>
        <ul className="flex gap-1" role="tablist">
          {tabs.map(([label, href]) => {
            const active = isActive(href);
            return (
              <li key={href} role="presentation">
                <Link
                  href={href}
                  role="tab"
                  aria-selected={active}
                  className={`relative block rounded-md px-4 py-2 no-underline transition-colors ${active ? "text-night-text" : "text-muted hover:text-accent"}`}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-md bg-surface-2"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <motion.div style={{ scaleX }} className="h-[2px] origin-left bg-accent" />
    </nav>
  );
}
