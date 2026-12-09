"use client";

import dynamic from "next/dynamic";

const Field3D = dynamic(() => import("./Field3D"), { ssr: false });

export default function HeroScene() {
  return (
    <section id="top" className="relative h-screen min-h-[640px] overflow-hidden">
      <div className="absolute inset-0">
        <Field3D />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper via-paper/10 to-paper/30" />
      <p className="absolute bottom-4 right-10 z-10 font-mono text-[11px] text-muted/70">
        SMAP model: NASA/JPL-Caltech. Terrain and weather are illustrative.
      </p>
      <div className="relative mx-auto flex h-full max-w-[1180px] flex-col justify-end px-10 pb-24">
        <p className="font-mono text-sm text-accent">Jingyuan Hou · M.S. Artificial Intelligence, Northeastern</p>
        <h1 className="font-display mt-4 max-w-[14ch] text-[clamp(3.5rem,8vw,7rem)] font-extrabold leading-[0.98] tracking-tight text-night-text">
          Teaching models to read the ground.
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-muted">
          The field above is a toy, but the question is real: given what a satellite sees and what the weather did,
          how wet is the soil underneath? That is my research.
        </p>
      </div>
    </section>
  );
}
